# NovaRelief — Multimodal AI Emergency Response Planner

**Amazon Nova AI Hackathon submission** · #AmazonNova

NovaRelief converts fragmented disaster information (situation reports, maps, road closure data, shelter capacity) into a structured **24-hour emergency response plan** using Amazon Nova foundation models.

---

## Stack

- **Frontend**: Next.js 14, Tailwind CSS
- **Backend**: FastAPI (Python)
- **AI**: Amazon Nova 2 Lite via Amazon Bedrock (multimodal)

---

## Setup

### 1. AWS Prerequisites

- AWS account with Amazon Bedrock enabled
- Nova 2 Lite model access enabled in your region (`us-east-1` recommended)
- IAM credentials with `bedrock:InvokeModel` permission

### 2. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate       # Windows: .venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Edit .env with your AWS credentials and verify NOVA_MODEL_ID

uvicorn app.main:app --reload --port 8000
```

Health check: http://localhost:8000/health

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open: http://localhost:3000

---

## Usage

1. Click **Load Demo Scenario** to pre-fill a California flood scenario
2. Optionally upload a PDF report, CSV data file, or map image
3. Click **Run Analysis**
4. View the 9-card structured response plan

**What-If Scenarios**: Add a scenario adjustment (e.g., "Highway 101 is now also closed") and re-run to see updated recommendations.

---

## Model ID Note

The default model ID is `us.amazon.nova-lite-v1:0` (cross-region inference profile).

For Nova 2 Lite, update `NOVA_MODEL_ID` in your `.env` file. Check the current model IDs at:
https://docs.aws.amazon.com/nova/

---

## Demo Files

Pre-built demo inputs are in `demo/sample_inputs/`:
- `incident.txt` — Northern California atmospheric river flood scenario
- `road_closures.csv` — Current road closure data
- `shelter_capacity.csv` — Shelter availability and capacity

---

## Response Plan Cards

1. Incident Summary
2. Affected Areas
3. Evacuation Recommendation
4. Shelter Plan
5. Transportation Access
6. Resource Deployment
7. 24-Hour Action Timeline
8. Infrastructure Risk
9. Assumptions & Confidence
