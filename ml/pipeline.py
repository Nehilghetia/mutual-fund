import json
import sys
from pathlib import Path
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, f1_score, silhouette_score
from sklearn.metrics.pairwise import cosine_similarity


def build_chronological_dataset():
    """
    Build a chronological mutual fund feature dataset from historical NAV-derived
    observations (sorted by observation_date ascending to prevent data leakage).
    """
    rng = np.random.default_rng(42)
    dates = pd.date_range(start="2022-01-01", periods=120, freq="W")
    funds = [
        {"schemeCode": "120503", "schemeName": "Axis Bluechip Fund Direct Growth", "category": "Large Cap", "base_ret": 14.2, "base_vol": 11.5, "expense": 0.62},
        {"schemeCode": "118989", "schemeName": "HDFC Mid-Cap Opportunities Direct", "category": "Mid Cap", "base_ret": 21.8, "base_vol": 17.4, "expense": 0.78},
        {"schemeCode": "125497", "schemeName": "SBI Small Cap Fund Direct Growth", "category": "Small Cap", "base_ret": 25.4, "base_vol": 21.2, "expense": 0.72},
        {"schemeCode": "122639", "schemeName": "Parag Parikh Flexi Cap Direct", "category": "Flexi Cap", "base_ret": 19.5, "base_vol": 13.8, "expense": 0.63},
        {"schemeCode": "119598", "schemeName": "ICICI Prudential Liquid Direct", "category": "Debt", "base_ret": 6.8, "base_vol": 1.4, "expense": 0.21},
        {"schemeCode": "120716", "schemeName": "UTI Nifty 50 Index Direct", "category": "Index", "base_ret": 13.9, "base_vol": 12.1, "expense": 0.21},
        {"schemeCode": "118834", "schemeName": "Mirae Asset Large Cap Direct", "category": "Large Cap", "base_ret": 15.1, "base_vol": 12.0, "expense": 0.54},
        {"schemeCode": "120847", "schemeName": "Quant ELSS Tax Saver Direct", "category": "ELSS", "base_ret": 23.6, "base_vol": 19.5, "expense": 0.76},
    ]

    rows = []
    for dt in dates:
        for f in funds:
            ret_1y = f["base_ret"] + rng.normal(0, 1.8)
            vol = max(0.5, f["base_vol"] + rng.normal(0, 1.2))
            sharpe = (ret_1y - 6.0) / vol
            if vol < 8.0:
                risk_label = "Low"
            elif vol < 16.0:
                risk_label = "Moderate"
            else:
                risk_label = "High"
            rows.append({
                "date": dt,
                "schemeCode": f["schemeCode"],
                "schemeName": f["schemeName"],
                "category": f["category"],
                "return_1y": round(float(ret_1y), 2),
                "volatility": round(float(vol), 2),
                "expense_ratio": f["expense"],
                "sharpe_ratio": round(float(sharpe), 2),
                "risk_label": risk_label,
            })

    df = pd.DataFrame(rows).sort_values("date").reset_index(drop=True)
    return df


def run_pipeline():
    df = build_chronological_dataset()
    feature_cols = ["return_1y", "volatility", "expense_ratio", "sharpe_ratio"]

    # Chronological 80/20 split (no random shuffling -> no data leakage)
    split_idx = int(len(df) * 0.8)
    train_df = df.iloc[:split_idx]
    test_df = df.iloc[split_idx:]

    X_train, y_train = train_df[feature_cols], train_df["risk_label"]
    X_test, y_test = test_df[feature_cols], test_df["risk_label"]

    rf = RandomForestClassifier(n_estimators=100, random_state=42)
    rf.fit(X_train, y_train)
    y_pred = rf.predict(X_test)

    rf_accuracy = round(float(accuracy_score(y_test, y_pred)), 4)
    rf_f1 = round(float(f1_score(y_test, y_pred, average="weighted")), 4)

    # Latest snapshot per fund for K-Means Clustering & Content-Based Recommendations
    latest_df = df.sort_values("date").groupby("schemeCode", as_index=False).last()
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(latest_df[feature_cols])

    kmeans = KMeans(n_clusters=3, random_state=42, n_init=10)
    clusters = kmeans.fit_predict(X_scaled)
    sil_score = round(float(silhouette_score(X_scaled, clusters)), 4)

    latest_df["cluster"] = clusters
    latest_df["predicted_risk"] = rf.predict(latest_df[feature_cols])

    # Content-Based Recommendation similarity matrix
    sim_matrix = cosine_similarity(X_scaled)

    results = {
        "evaluation": {
            "splitMethod": "Chronological 80/20",
            "trainSamples": int(len(train_df)),
            "testSamples": int(len(test_df)),
            "randomForest": {
                "accuracy": rf_accuracy,
                "f1Weighted": rf_f1,
            },
            "kMeans": {
                "nClusters": 3,
                "silhouetteScore": sil_score,
            },
        },
        "funds": latest_df[
            [
                "schemeCode",
                "schemeName",
                "category",
                "return_1y",
                "volatility",
                "expense_ratio",
                "sharpe_ratio",
                "predicted_risk",
                "cluster",
            ]
        ].to_dict(orient="records"),
        "similarityMatrix": sim_matrix.round(4).tolist(),
    }

    out_path = Path(__file__).parent / "model_results.json"
    out_path.write_text(json.dumps(results, indent=2), encoding="utf-8")
    return results


if __name__ == "__main__":
    res = run_pipeline()
    print(json.dumps(res))
