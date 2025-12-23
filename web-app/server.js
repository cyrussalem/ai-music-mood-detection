const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const Application = require('./backend/application');

const app = express();
const PORT = 8080;

const application = new Application();
// Middleware to parse JSON bodies
app.use(bodyParser.json());

// Serve the Angular app from the static directory
const angularAppPath = path.join(__dirname, 'angular-ui/dist/angular-ui/browser');
app.use(express.static(angularAppPath));

// GET endpoint for system-status
app.get('/system-status', (req, res) => {
    res.json(application.getSystemStatus());
});

app.get('/connection-settings', (req, res) => {
    res.json(application.getConnectionSettings());
});

// POST endpoint for connection-settings
app.post('/connection-settings', (req, res) => {
    const connectionSettings = req.body;
    // Handle the connection settings (e.g., save to a database)
    console.log('Received connection settings:', connectionSettings);
    application.setConnectionSettings(connectionSettings);
    res.json({ message: 'Connection settings received', data: connectionSettings });
});

app.get('/dashboard-settings', (req, res) => {
    res.json(application.getApplicationSettings());
});

// POST endpoint for dashboard-settings
app.post('/dashboard-settings', (req, res) => {
    const dashboardSettings = req.body;
    // Handle the dashboard settings (e.g., save to a database)
    console.log('Received dashboard settings:', dashboardSettings);
    application.setApplicationSettings(dashboardSettings);
    res.json({ message: 'Dashboard settings received', data: dashboardSettings });
});

app.post('/ai-music-status', (req, res) => {
    const aiMusicStatus = req.body;
    // Handle the dashboard settings (e.g., save to a database)
    console.log('Received AI music status:', JSON.stringify(aiMusicStatus, null, 2));
    const userAudioSettings = application.getApplicationSettings()
    console.log('RESPONDING WITH USER AUDIO SETTINGS');
    res.json(userAudioSettings);
    console.log('RESPONSE DONE');

    setImmediate(
        () => {
            application.processAiMusicStatus(aiMusicStatus);
        }
    );
});


// Fallback to serve the Angular app for all other routes
app.get('*', (req, res) => {
    res.sendFile(path.join(angularAppPath, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
