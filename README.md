Smart Waste Management System
=============================

An intelligent urban waste management system that uses IoT sensors, autonomous robots, and optimized routing to automate waste collection. The system monitors bin fill levels in real-time and dispatches autonomous robots to collect waste only when needed.

🎯 Key Features
---------------

*   **Real-time Monitoring**: Track bin fill levels, truck locations, and depot status on an interactive map
    
*   **Automatic Mission Creation**: System automatically creates collection missions when bins reach 90% capacity
    
*   **Autonomous Navigation**: ROS2-powered robots navigate using GPS waypoints and the NAV2 stack
    
*   **Route Optimization**: OSRM generates efficient collection routes
    
*   **Live Notifications**: Real-time alerts sent to employees via web dashboard and email
    
*   **Interactive Dashboard**: Manage bins, trucks, depots, employees, and missions through a React-based interface
    

🏗️ System Architecture
-----------------------

*   **Frontend**: React + TypeScript with Leaflet for interactive mapping
    
*   **Backend**: Spring Boot REST API
    
*   **Database**: MongoDB (NoSQL)
    
*   **Robot Platform**: ROS2 with NAV2 navigation stack
    
*   **Simulation**: Gazebo with TurtleBot3 Waffle
    
*   **Bridge**: FastAPI server connecting Spring Boot backend to ROS2
    

📋 Prerequisites
----------------

Before running the system, ensure you have the following installed:

*   **ROS2** (Humble or later recommended)
    
*   **NAV2** navigation stack
    
*   **Gazebo** simulator
    
*   **Docker** and **Docker Compose**
    
*   **MongoDB** (running on host machine)
    

### ROS2 Dependencies

Install the required ROS2 packages:

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   sudo apt install ros--navigation2  sudo apt install ros--nav2-bringup  sudo apt install ros--turtlebot3*  sudo apt install ros--robot-localization   `

Replace with your ROS2 distribution (e.g., humble, iron).

🚀 Getting Started
------------------

### Step 1: Launch ROS2 Simulation Environment

Navigate to your ROS2 workspace and launch all necessary components:

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   cd nav2_ws  ./launch_all.sh   `

This script will start:

*   **Gazebo** simulation environment with custom world
    
*   **RViz** for navigation visualization
    
*   **NAV2** navigation stack
    
*   **Dual EKF** for sensor fusion
    
*   **FastAPI bridge** for backend-ROS2 communication
    

### Step 2: Start MongoDB

Ensure MongoDB is running on your host machine:

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   # Start MongoDB service  sudo systemctl start mongod  # Verify MongoDB is running  sudo systemctl status mongod   `

### Step 3: Launch Backend and Frontend

Start the Spring Boot backend and React frontend using Docker Compose:

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   # Build and start containers  docker compose up --build   `

### Step 4: Access the Application

Once all services are running:

*   **Frontend Dashboard**: [http://localhost:3000](http://localhost:3000/)
    
*   **Backend API**: [http://localhost:9090/api](http://localhost:9090/api)
    

📖 Usage Guide
--------------

### For Administrators

1.  **Login** to the admin dashboard at http://localhost:3000
    
2.  **Add Bins**: Click on the map to place bins or use the sidebar form
    
3.  **Add Trucks**: Register trucks and assign them to depots
    
4.  **Create Depots**: Define depot locations and capacities
    
5.  **Monitor Missions**: View active missions and robot movements in real-time
    

### For Employees

1.  **Login** to the employee dashboard
    
2.  **View Notifications**: Check assigned missions and alerts
    
3.  **Start Missions**: Click "Start Mission" to dispatch the robot
    
4.  **Track Progress**: Monitor mission status and robot location on the map
    

### Mission Workflow

1.  **Automatic Trigger**: When a bin reaches 90% capacity, a mission is automatically created
    
2.  **Route Planning**: OSRM calculates the optimal route (depot → bin → depot)
    
3.  **Notification**: Employee receives notification via dashboard and email
    
4.  **Execution**: Employee starts the mission, and the robot begins navigation
    
5.  **Real-time Tracking**: Dashboard shows live robot position on the map
    
6.  **Completion**: Mission automatically completes when robot returns to depot
    

🗂️ Project Structure
---------------------

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   smart-waste-management/  ├── backend/              # Spring Boot application  │   ├── src/  │   │   ├── controllers/  # REST API endpoints  │   │   ├── services/     # Business logic  │   │   ├── models/       # Data models  │   │   └── repositories/ # MongoDB repositories  │   └── Dockerfile  ├── frontend/             # React application  │   ├── src/  │   │   ├── components/   # React components  │   │   ├── pages/        # Main pages  │   │   └── services/     # API services  │   └── Dockerfile  ├── nav2_ws/              # ROS2 workspace  │   ├── launch_all.sh     # Launch script  │   └── src/              # ROS2 packages  └── docker-compose.yml    # Docker orchestration   `

🔧 API Endpoints
----------------

### Bins

*   GET /api/bins - Get all bins
    
*   POST /api/bins - Create new bin
    
*   PUT /api/bins/{id} - Update bin
    
*   DELETE /api/bins/{id} - Delete bin
    

### Missions

*   GET /api/missions - Get all missions
    
*   POST /api/missions - Create mission
    
*   POST /api/missions/{id}/execute - Execute mission
    
*   PUT /api/missions/{id} - Update mission status
    

### Trucks

*   GET /api/trucks - Get all trucks
    
*   POST /api/trucks - Create truck
    
*   PUT /api/trucks/{id} - Update truck
    

### Notifications

*   GET /api/notifications/employee/{id} - Get employee notifications
    
*   PUT /api/notifications/{id}/read - Mark as read
    

🧪 Testing in Simulation
------------------------

The system has been validated using Gazebo simulation:

1.  **Custom World**: Realistic campus environment with roads and obstacles
    
2.  **TurtleBot3 Waffle**: Equipped with GPS sensor for navigation
    
3.  **GPS Waypoints**: Converts latitude/longitude to robot navigation goals
    
4.  **Obstacle Avoidance**: NAV2 local planner handles dynamic obstacles
    
5.  **Real-time Updates**: Position updates sent to backend every second
    

🛠️ Troubleshooting
-------------------

### ROS2 Launch Issues

*   Ensure all ROS2 dependencies are sourced: source /opt/ros//setup.bash
    
*   Check that launch\_all.sh has execute permissions: chmod +x launch\_all.sh
    

### MongoDB Connection Errors

*   Verify MongoDB is running: sudo systemctl status mongod
    
*   Check connection string in backend configuration
    

### Docker Container Issues

*   Clear old containers: docker compose down -v
    
*   Rebuild images: docker compose up --build
    

### Navigation Problems

*   Verify GPS sensor is publishing: ros2 topic echo /gps/fix
    
*   Check NAV2 status in RViz
    

👥 Authors
----------

*   **Adam Maazoun**
    
*   **Ismail Fakhfakh**
    
*   **Yesmine Medhioub**
    

**Institution**: Higher Institute of Computer Science and Multimedia of Sfax**Program**: 2nd Year Engineering - Software Engineering**Academic Year**: 2025-2026

📚 References
-------------

*   [ROS2 Documentation](https://docs.ros.org/)
    
*   [NAV2 with GPS Waypoints](https://docs.nav2.org/tutorials/docs/navigation2_with_gps.html)
    
*   [Spring Boot](https://spring.io/projects/spring-boot)
    
*   [MongoDB](https://www.mongodb.com/docs)
    
*   [React](https://react.dev/)
    

📄 License
----------

This project was developed as part of an academic coursework at the Higher Institute of Computer Science and Multimedia of Sfax.

For more detailed information, please refer to the full project report.# intelligent-urban-waste-management-system
# intelligent-urban-waste-management-system
