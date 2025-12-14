import rclpy
from rclpy.node import Node
from std_msgs.msg import String
import json
# import time # No longer needed if using timers
import requests # New import for HTTP requests
from nav2_simple_commander.robot_navigator import BasicNavigator
from nav2_gps_waypoint_follower_demo.utils.gps_utils import latLonYaw2Geopose
SPRING_SERVER_URL = "http://localhost:9090/api/missions" 

class MissionReceiver(Node):
    def __init__(self):
        super().__init__('mission_receiver')

        self.subscription = self.create_subscription(
            String,
            'mission_start',
            self.start_mission,
            10
        )

        self.navigator = BasicNavigator("basic_navigator")
        self.navigator.waitUntilNav2Active(localizer='robot_localization')
        
        self.current_mission_id = None 
        
        # Create a timer to periodically check mission status (e.g., every 1.0 second)
        self.status_timer = self.create_timer(1.0, self.check_mission_status) 

        self.get_logger().info("🚀 MissionReceiver ready to receive missions!")

    def update_server_status(self, mission_id):
        """Sends a PUT request to the Spring server to update the mission status."""
        
        # Construct the specific endpoint for the mission
        url = f"{SPRING_SERVER_URL}/{mission_id}"
        
        # Define the data payload
        payload = {
            "status": "COMPLETED"
        }
        
        # Define headers
        headers = {
            "Content-Type": "application/json"
        }
        
        try:
            # Send the PUT request
            response = requests.put(url, headers=headers, data=json.dumps(payload), timeout=5)

            # Check if the request was successful (200 OK, 201 Created, 204 No Content, etc.)
            if response.status_code in [200, 204]:
                self.get_logger().info(f"✅ Server updated: Mission {mission_id} set to COMPLETED.")
            else:
                self.get_logger().error(
                    f"❌ Failed to update server for mission {mission_id}. "
                    f"Status code: {response.status_code}, Response: {response.text}"
                )
                
        except requests.exceptions.RequestException as e:
            self.get_logger().error(f"❌ HTTP Request Error for mission {mission_id}: {e}")


    def check_mission_status(self):
        # Only check if a mission is currently running
        if self.current_mission_id is None:
            return

        if self.navigator.isTaskComplete():
            mission_id = self.current_mission_id
            
            self.get_logger().info(f"✅ Mission {mission_id} completed locally.")
            
            # --- ACTION: Send PUT request to Spring server ---
            self.update_server_status(mission_id)
            
            # Reset the mission ID
            self.current_mission_id = None
            
        # else: Mission is still in progress

    def start_mission(self, msg):
        try:
            mission = json.loads(msg.data)
            mission_id = mission["missionId"]
            waypoints = mission["path"] 

            if self.current_mission_id is not None:
                 self.get_logger().warn(f"⚠️ A mission ({self.current_mission_id}) is already running. Ignoring new mission {mission_id}.")
                 return

            self.get_logger().info(f"📌 Received mission {mission_id}")

            # Convert to GeoPose list
            gepose_wps = []
            for wp in waypoints:
                latitude = wp["latitude"]
                longitude = wp["longitude"]
                yaw=None
                gepose_wps.append(latLonYaw2Geopose(latitude, longitude, yaw))

            # Start waypoint following 
            self.navigator.followGpsWaypoints(gepose_wps )
            
            # Set the current mission ID to start the timer check
            self.current_mission_id = mission_id 
            
            self.get_logger().info(f"🏁 Starting mission {mission_id} with {len(gepose_wps)} waypoints")

        except Exception as e:
            self.get_logger().error(str(e))


def main():
    rclpy.init()
    node = MissionReceiver()
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        node.get_logger().info("🛑 Shutting down MissionReceiver...")
    finally:
        rclpy.shutdown()


if __name__ == "__main__":
    main()