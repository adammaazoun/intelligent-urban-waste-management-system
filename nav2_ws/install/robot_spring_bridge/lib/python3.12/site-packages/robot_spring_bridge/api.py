from fastapi import FastAPI
import threading
import rclpy
from std_msgs.msg import String
import json

app = FastAPI()
ros_node = None

class ROSBridge:
    def __init__(self):
        self.node = rclpy.create_node('ros_bridge')
        self.publisher = self.node.create_publisher(String, 'mission_start', 10)

    def publish_mission(self, payload: dict):
        msg = String(data=json.dumps(payload))
        self.publisher.publish(msg)

@app.on_event("startup")
def startup_event():
    global ros_node
    rclpy.init()
    ros_node = ROSBridge()
    threading.Thread(target=lambda: rclpy.spin(ros_node.node), daemon=True).start()

@app.post("/mission")
async def start_mission(payload: dict):
    ros_node.publish_mission(payload)
    return {"status": "Mission published to ROS2", "received": payload}


