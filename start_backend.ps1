$projectPath = "c:\Users\hp\OneDrive\Desktop\Crop Monitoring\college_project"
Set-Location $projectPath
python -m uvicorn backend:app --reload --host 127.0.0.1 --port 8000
