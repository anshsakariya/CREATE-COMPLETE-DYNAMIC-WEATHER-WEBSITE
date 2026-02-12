const http = require("http");
const fs = require("fs");
const axios = require("axios");

// Read your HTML template
const home_file = fs.readFileSync("home.html", "utf-8");

// Function to replace placeholders in HTML with real data
const replace_val = (tempVal, orgVal) => {
    let temperature = tempVal.replace("{%temp_val%}", orgVal.current_weather.temperature);
    temperature = temperature.replace("{%temp_min%}", orgVal.current_weather.temperature); // Open-Meteo doesn't give min
    temperature = temperature.replace("{%temp_max%}", orgVal.current_weather.temperature); // Open-Meteo doesn't give max
    temperature = temperature.replace("{%location%}", "Bangalore"); // Hardcoded location
    temperature = temperature.replace("{%country%}", "IN"); // Hardcoded country
    temperature = temperature.replace("{%temp_status%}", "N/A"); // No description in Open-Meteo
    return temperature;
};

// Create HTTP server
const server = http.createServer((req, res) => {
    if (req.url == "/") {
        axios.get("https://api.open-meteo.com/v1/forecast?latitude=12.97&longitude=77.59&current_weather=true")
            .then(response => {
                const obj_data = response.data;          // Get JSON data
                const modifiedFile = replace_val(home_file, obj_data); // Replace placeholders
                
                res.writeHead(200, { 'Content-Type': 'text/html' });
                res.end(modifiedFile);
            })
            .catch(error => {
                console.error("Error:", error);
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end("Internal Server Error");
            });
    } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end("Page Not Found");
    }
});

// Server running on port 8000
server.listen(3000, "127.0.0.1", () => {
    console.log("Server is running at http://127.0.0.1:3000/");
});
