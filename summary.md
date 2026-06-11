Project: SEED — Smart Environmental & Earth Data System
1. Project Overview
SEED (Smart Environmental & Earth Data System) is an IoT-based real-time agricultural monitoring system that detects the health of underground plants and soil across entire fields. A motorized device equipped with a camera and GPS moves along a predefined path around the field, capturing images at regular intervals. These images are processed through an AI/ML pipeline to identify health issues such as nutrient deficiencies, drought stress, or disease. The results are stored in a database and displayed on a web dashboard, allowing farmers and agronomists to take timely, informed action.

1.1 Problem Statement
Traditional field inspection is manual, time-consuming, and covers only a small portion of the field. Soil and underground plant health issues often go undetected until they cause significant crop loss. SEED automates this process, enabling continuous, full-field monitoring without human effort.

1.2 Key Goals
•	Automate image capture across the entire field using a moving device
•	Tag every captured image with precise GPS coordinates and timestamp
•	Analyze images using a trained AI model to detect plant and soil health issues
•	Store all analysis results in a structured, queryable database
•	Display a real-time, color-coded health map on a web dashboard
•	Send alerts when critical health issues are detected

Build a full-stack web platform for an agricultural field monitoring system where a rover moves through fields capturing soil/plant health data.

Backend (Node.js + Express + MongoDB)

Build a REST API with these routes:
Auth: POST /api/auth/register, POST /api/auth/login (JWT based)
Captures: POST /api/captures (rover posts data here), GET /api/captures/field/:fieldId/map (returns GPS points + health status), GET /api/captures/:id (full capture detail)
Analytics: GET /api/analytics/field/:fieldId/trends (health over time, grouped by day), GET /api/analytics/field/:fieldId/summary (overall health score)
Alerts: GET /api/alerts/field/:fieldId, PUT /api/alerts/:alertId/dismiss
Devices: PUT /api/devices/:deviceId/location (rover posts live GPS every 2s), GET /api/devices
MongoDB collections: captures (image_url, latitude, longitude, captured_at, sensors: {soil_moisture, temperature, humidity, ph_level}, analysis: {health_status, confidence, issues[], affected_area_percent}, is_analyzed), fields, devices, alerts, users
ML service must be mocked — services/mlService.js returns fake health analysis. Rover simulator script simulate_rover.js should POST fake captures every 5 seconds with random GPS drift and sensor values. Socket.io must emit rover_location_update whenever PUT /api/devices/:deviceId/location is called.

Frontend (React + TailwindCSS)
5 pages:
Dashboard — field health map (Leaflet.js, color-coded dots: green/yellow/red), summary metric cards (total captures, healthy %, active alerts, active rovers), alerts panel, live rover dot moving on map via Socket.io
Field View — detailed map for one field, all capture points plotted, filter by health status and date range
Capture Detail — single capture page showing image, all sensor readings, AI analysis result, GPS location on mini map
Analytics — health trend line chart (Recharts), issue frequency bar chart, soil moisture and pH graphs over time
Devices — rover status cards, battery level, last seen, live location
Design — dark theme, agricultural/earth tones (greens, ambers, soil browns), clean professional dashboard aesthetic, sidebar navigation, responsive

Key rules:

ML API is mocked, swap-ready via env variable ML_API_URL
Rover simulator works independently via node simulate_rover.js
All APIs return consistent JSON: { success: true, data: {...} } or { success: false, error: "message" }
JWT auth middleware on all routes except login/register
Socket.io integrated for real-time rover tracking only