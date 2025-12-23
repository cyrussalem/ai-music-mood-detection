const LightingManager = require('./lighting-manager');
class Application {
    constructor() {
        this.connectionSettings = null;
        this.applicationSettings = {
            inputVolume: 55
        };
        this.systemStatus = null;
        this.lightingManager = new LightingManager();
        this.lightingManager.connectToLightingController('AI-Controller', 'test').catch(err => {
            console.error(err);
        });

        // setTimeout(() => {
        //     this.startDemoLightingMoodChange()
        // }, 2000);
    }

    // Getter for connectionSettings
    getConnectionSettings() {
        return this.connectionSettings;
    }

    // Setter for connectionSettings
    setConnectionSettings(settings) {
        this.connectionSettings = settings;
    }

    // Getter for applicationSettings
    getApplicationSettings() {
        return this.applicationSettings;
    }

    // Setter for applicationSettings
    setApplicationSettings(settings) {
        this.applicationSettings = settings;
    }

    getSystemStatus() {
        return this.systemStatus;
    }

    // Setter for applicationSettings
    setSystemStatus(settings) {
        this.systemStatus = settings;
    }

    processAiMusicStatus(musicStatus) {
        this.applicationSettings.bpm = Math.round(musicStatus.bpm);
        this.applicationSettings.beatTime = musicStatus.beatTime;
        this.applicationSettings.mood = musicStatus.mood;
        this.applicationSettings.fastMoodChange = musicStatus.fastMoodChange;

        this.lightingManager.setLightingMood(this.applicationSettings);
        this.lightingManager.setBpm(this.applicationSettings);

    }

    startDemoLightingMoodChange() {
        this.processAiMusicStatus({
            bpm: 128,
            beatTime: 0,
            mood: 'silence',
            fastMoodChange: 'NONE'
        });

        setTimeout(() => {
            this.processAiMusicStatus({
                bpm: 128,
                beatTime: 0,
                mood: 'intro',
                fastMoodChange: 'NONE'
            });
        }, 2000);

        setTimeout(() => {
            this.processAiMusicStatus({
                bpm: 128,
                beatTime: 0,
                mood: 'intro-intense',
                fastMoodChange: 'NONE'
            });
        }, 8000);

        setTimeout(() => {
            this.processAiMusicStatus({
                bpm: 128,
                beatTime: 0,
                mood: 'intro-intense',
                fastMoodChange: 'INTENSE_RISE'
            });
        }, 12000);

        setTimeout(() => {
            this.processAiMusicStatus({
                bpm: 128,
                beatTime: 0,
                mood: 'buildup-slow',
                fastMoodChange: 'NONE'
            });
        }, 14000);

        setTimeout(() => {
            this.processAiMusicStatus({
                bpm: 128,
                beatTime: 0,
                mood: 'buildup-fast',
                fastMoodChange: 'NONE'
            });
        }, 20000);

        setTimeout(() => {
            this.processAiMusicStatus({
                bpm: 128,
                beatTime: 0,
                mood: 'buildup-fast',
                fastMoodChange: 'INTENSE_RISE'
            });
        }, 24000);

        setTimeout(() => {
            this.processAiMusicStatus({
                bpm: 128,
                beatTime: 0,
                mood: 'breakdown',
                fastMoodChange: 'NONE'
            });
        }, 26000);

        setTimeout(() => {
            this.processAiMusicStatus({
                bpm: 128,
                beatTime: 0,
                mood: 'breakdown-intense',
                fastMoodChange: 'NONE'
            });
        }, 32000);

        setTimeout(() => {
            this.processAiMusicStatus({
                bpm: 128,
                beatTime: 0,
                mood: 'intro',
                fastMoodChange: 'INTENSE_FALL'
            });
        }, 35000);

        setTimeout(() => {
            this.processAiMusicStatus({
                bpm: 128,
                beatTime: 0,
                mood: 'intro',
                fastMoodChange: 'NONE'
            });
        }, 38000);

        setTimeout(() => {
            this.processAiMusicStatus({
                bpm: 128,
                beatTime: 0,
                mood: 'intro',
                fastMoodChange: 'INTENSE_FALL'
            });
        }, 42000);

        setTimeout(() => {
            this.processAiMusicStatus({
                bpm: 128,
                beatTime: 0,
                mood: 'silence',
                fastMoodChange: 'NONE'
            });
        }, 44000);

        setTimeout(() => {
            this.startDemoLightingMoodChange();
        }, 50000);
    }
}

module.exports = Application;