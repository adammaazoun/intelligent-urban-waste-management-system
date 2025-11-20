#include <WiFi.h>
#include <HTTPClient.h>

const char* ssid     = "TT_A7C8";
const char* password = "yab8do8875";

String binId = "691ef7d6f17032a0f4cd6dbc";
String apiUrl = String("http://192.168.1.12:9090/api/bins/") + binId;



#define TRIG1 4
#define ECHO1 18
#define TRIG2 17
#define ECHO2 19
#define TRIG3 5
#define ECHO3 16

// Baseline distances at 0% (empty)
float baseS1 = 14.74;
float baseS2 = 14.16;
float baseS3 = 14.50;
int lastSentFill = -1; 
// Detection threshold (cm smaller than baseline = object close)
float threshold = 2.0; // tune if needed

// Number of samples per sensor to smooth noise
const int SAMPLES = 5;

float getSingleDistance(int trigPin, int echoPin) {
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);
  
  long duration = pulseIn(echoPin, HIGH, 30000);
  if (duration == 0) return 999; // no echo or blocked
  return duration * 0.034 / 2;
}

float getStableDistance(int trigPin, int echoPin) {
  float sum = 0;
  int validCount = 0;
  for (int i = 0; i < SAMPLES; i++) {
    float d = getSingleDistance(trigPin, echoPin);
    if (d < 900) { // ignore outliers
      sum += d;
      validCount++;
    }
    delay(60); // short delay between samples
  }
  if (validCount == 0) return 999;
  return sum / validCount; // average
}

bool isTriggered(float distance, float baseline) {
  return (distance < (baseline - threshold)) || (distance > 100);
}
String getTimestamp() {
  time_t now = time(nullptr);
  struct tm* timeinfo = gmtime(&now);

  char buffer[30];
  strftime(buffer, sizeof(buffer), "%Y-%m-%dT%H:%M:%SZ", timeinfo);

  return String(buffer);
}

void sendUpdateToServer(int fillPercent) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi not connected!");
    return;
  }

  WiFiClient client;
  Serial.println("=== Network Info ===");
  Serial.print("ESP32 IP: ");
  Serial.println(WiFi.localIP());
  Serial.print("Gateway: ");
  Serial.println(WiFi.gatewayIP());
  Serial.print("Subnet: ");
  Serial.println(WiFi.subnetMask());
  Serial.print("DNS: ");
  Serial.println(WiFi.dnsIP());
  Serial.println("===================");

  // Test basic connectivity
  WiFiClient testClient;
  Serial.println("Testing connection to 192.168.1.12:9090...");
  
  if (!testClient.connect("192.168.1.12", 9090)) {
    Serial.println("Cannot connect to server!");
    Serial.println("Possible issues:");
    Serial.println("1. ESP32 and server on different networks/subnets");
    Serial.println("2. Firewall blocking port 9090");
    Serial.println("3. Server not listening on 0.0.0.0");
    return;
  }
  
  Serial.println("Connection successful!");
  testClient.stop();
  Serial.print("Connecting to: ");
  Serial.println(apiUrl);

  if (!client.connect("192.168.1.12", 9090)) {
    Serial.println("Connection failed!");
    return;
  }

  String timestamp = getTimestamp();

  String json = "{";
  json += "\"fillLevel\":" + String(fillPercent) + ",";
  json += "\"needCollection\":" + String(fillPercent >= 90 ? "true" : "false") + ",";
  json += "\"lastUpdate\":\"" + timestamp + "\"";
  json += "}";

  Serial.println("Sending JSON:");
  Serial.println(json);

  String request = "PUT /api/bins/" + String(binId) + " HTTP/1.1\r\n";
  request += "Host: 192.168.1.12:9090\r\n";
  request += "Content-Type: application/json\r\n";
  request += "Content-Length: " + String(json.length()) + "\r\n";
  request += "Connection: close\r\n\r\n";
  request += json;

  client.print(request);

  // Wait for response
  unsigned long timeout = millis();
  while (client.available() == 0) {
    if (millis() - timeout > 5000) {
      Serial.println("Timeout!");
      client.stop();
      return;
    }
  }

  // Read response
  while (client.available()) {
    String line = client.readStringUntil('\r');
    Serial.print(line);
  }

  client.stop();
  Serial.println("\nConnection closed");
}
void setup() {
  Serial.begin(115200);
  pinMode(TRIG1, OUTPUT); pinMode(ECHO1, INPUT);
  pinMode(TRIG2, OUTPUT); pinMode(ECHO2, INPUT);
  pinMode(TRIG3, OUTPUT); pinMode(ECHO3, INPUT);
  Serial.println("Stable ultrasonic system started!");

  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi connected!");

  // Sync time ONCE
  configTime(0, 0, "pool.ntp.org", "time.nist.gov");

  Serial.print("Waiting for NTP time...");
  time_t now = time(nullptr);

  while (now < 100000) {
      delay(500);
      Serial.print(".");
      now = time(nullptr);
  }
  Serial.println("\nTime synchronized!");
}

void loop() {
  float d1 = getStableDistance(TRIG1, ECHO1);
  float d2 = getStableDistance(TRIG2, ECHO2);
  float d3 = getStableDistance(TRIG3, ECHO3);

  bool t1 = isTriggered(d1, baseS1);
  bool t2 = isTriggered(d2, baseS2);
  bool t3 = isTriggered(d3, baseS3);

  int fillPercent = 0;
  if (t1) fillPercent = 90;
  else if (t3) fillPercent = 50;
  else if (t2) fillPercent = 20;

  Serial.printf("S1: %.2f | S2: %.2f | S3: %.2f -> Bin Fill: >%d%%\n",
                d1, d2, d3, fillPercent);
  if (fillPercent != lastSentFill) {
    Serial.println("Change detected → sending update...");
    sendUpdateToServer(fillPercent);
    lastSentFill = fillPercent;
  } else {
    Serial.println("No change → no update sent.");
  }
  delay(1500); // extra stability pause between readings
}
