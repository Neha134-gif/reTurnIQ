# reTurnIQ

Know which orders may come back, before you ship them.

reTurnIQ is a web app for small online sellers. Upload a CSV of orders and it shows each order’s return risk, the signals behind it, an estimated cost and a suggested action.

Built for OpenVerse ’26 by Neha Mishra (Leader) and Pinki Kumari, GL Bajaj Institute of Technology and Management, Greater Noida.

## What works now

- Signup and login with hashed passwords and JWT-protected routes
- CSV upload, bulk scoring and a sample CSV to download
- Single order prediction form
- Return probability and risk level for each order
- Top risk factors from XGBoost SHAP values
- Ship / Hold decision saved with each order
- Estimated return cost
- Dashboard with search, charts and order detail

| Risk level | Return probability |
|---|---|
| Low | below 30% |
| Medium | 30% to below 60% |
| High | 60% or above |

Estimated cost = return probability × ₹200. The ₹200 is an assumption, not a measured figure.

## Tech stack

- Frontend: React (Vite), custom CSS
- Backend: Python, FastAPI, SQLAlchemy, SQLite
- Machine learning: XGBoost, scikit-learn, Pandas, Joblib

## API

| Method | Route | Purpose |
|---|---|---|
| GET | `/`, `/health` | Backend check |
| POST | `/signup`, `/login` | Accounts |
| POST | `/predict` | Score one order |
| POST | `/upload-csv` | Score a CSV of orders |
| see `/docs` | `/orders/{id}/decision` | Save Ship or Hold |
| GET | `/orders` | Saved orders |
| GET | `/analytics` | Dashboard numbers |

## Run locally

Backend:

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Environment variables: the backend uses `JWT_SECRET_KEY` and `FRONTEND_URL`; the frontend uses `VITE_API_URL`.

API docs open at `http://localhost:8000/docs`.

## Model

We compared Logistic Regression, Random Forest and XGBoost, and selected XGBoost. The saved model is `ml/models/return_risk_model.joblib`. Test results on 40,000 records at a 0.30 threshold:

| Precision | Recall | F1 | ROC-AUC |
|---|---|---|---|
| 47.8% | 98.9% | 0.64 | 0.59 |

## Limitations

- This is an early model. At the 0.30 threshold it flags most orders, so it does not yet separate risky and safe orders well.
- The main training data has no cash-on-delivery orders.
- This is a hackathon prototype. Do not upload real customer data.

## Planned

- Order confirmation message through n8n
- COD to prepaid what-if check
- Better model accuracy
- Deployment on Vercel and Render