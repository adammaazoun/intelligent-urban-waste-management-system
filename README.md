# Intelligent Urban Waste Management System

## Architecture
- **Frontend**: React + Vite (Port 5173)
- **Backend**: Spring Boot (Port 9090)
- **Database**: MongoDB (Port 27017)
- **ROS2 Bridge**: FastAPI (Port 8000) - Not Dockerized
- **IoT Device**: ESP32 (WiFi connected)

## Setup

### Prerequisites
- Docker & Docker Compose
- Node.js 20+ (for FastAPI development)
- Python 3.9+ (for FastAPI)
- Arduino IDE (for ESP32)

### Installation

1. **Clone and navigate to project**
```bash
   cd intelligent-urban-waste-management-system
```

2. **Install Avahi daemon (for mDNS on Linux)**
```bash
   sudo apt-get install avahi-daemon
   sudo systemctl enable avahi-daemon
   sudo systemctl start avahi-daemon
```

3. **Start Docker services**
```bash
   docker-compose up --build
```

4. **Start FastAPI (separate terminal)**
```bash
   cd fastapi-service
   pip install -r requirements.txt
   python main.py
```

5. **Flash ESP32**
   - Open `esp32/esp32_smartwaste.ino` in Arduino IDE
   - Install libraries listed in `libraries.txt`
   - Upload to ESP32

## Access Points
- Frontend: http://localhost:5173
- Backend API: http://localhost:9090
- FastAPI: http://localhost:8000
- MongoDB: localhost:27017

## ESP32 Configuration
1. Power on ESP32
2. Connect to WiFi: `SmartWaste-Setup`
3. Navigate to http://192.168.4.1
4. Configure WiFi and Server settings
5. ESP32 will auto-discover server via mDNS (smartwaste.local)