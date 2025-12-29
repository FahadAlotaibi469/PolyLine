PolyLine | Self-Hosted Telemetry Generator

PolyLine is a specialized Homelab tool designed to generate high-fidelity .GPX movement data for Android location simulation (specifically for the Lockito app).

It runs as a microservice on a Proxmox LXC Container, utilizing FastAPI for asynchronous processing and WebSockets for real-time data visualization.

🚀 Key Features

Real-Time Visualization: The frontend visualizes the route generation algorithm step-by-step using Leaflet.js and WebSockets.

Smart Triangulation: Uses OpenStreetMap data to ensure start/end points are located on actual  roads, not random coordinates.

Cinematic UI: A custom "Glassmorphism" interface built with TailwindCSS that adapts from a dashboard to a compact status widget.

Automated Workflow: Generates compliant GPX files with fixed velocity headers (100km/h) for automated testing.

🛠️ Tech Stack

Infrastructure: Proxmox VE (LXC Container), Systemd Service.

Backend: Python 3.11, FastAPI, Uvicorn (Async/Await architecture).

Frontend: Vanilla JavaScript, Leaflet.js, TailwindCSS.

Protocols: WebSockets (WSS) for live telemetry streaming.

Networking: Cloudflare Tunnel for secure public access without port forwarding.

📂 Architecture Overview

[User Browser] <--> [Cloudflare Tunnel] <--> [Proxmox LXC]
                                                |
                                          [FastAPI Server]
                                            /     \
                                    [GraphHopper] [Overpass API]



🔒 Code Note

This repository contains the architectural skeleton and frontend assets of PolyLine. The core routing logic (RouteGenerator implementation) has been redacted as it contains proprietary algorithms.

Built by Fahad Alotaibi
