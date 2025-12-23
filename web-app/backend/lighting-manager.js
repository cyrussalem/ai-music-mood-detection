const net = require('net');
const LightingStateMachine  = require('./lighting-state-machine/state-machine');

const lightingButtons = {
    movements: {
        slow:['all-move-slow'],
        fast:['all-move-fast-shifted', 'all-up-and-down', 'all-left-and-right'],
        intenseRise: ['all-moving-sideways-fast'],
        intenseFall: ['all-moving-down-slow'],
    },
    themes: {
        red: {
            patterns: {
                still:['all-moving-red-still'],
                slow:['red-white-shifted'],
                fast: ['red-white-swap'],
                intense:['red-white-swap-strobe']
            },
            pars: {
                intense: ['pars-red-yellow-strobe']
            },
        },
        orange: {
            patterns: {
                still:['all-moving-orange-still'],
                slow:['orange-white-shifted'],
                fast: ['orange-white-swap'],
                intense:['orange-white-swap-strobe']
            },
            pars: {
                intense: ['pars-red-yellow-strobe']
            },
        },
        blue: {
            patterns: {
                still:['all-moving-blue-still'],
                slow:['blue-white-shifted'],
                fast: ['blue-white-swap'],
                intense:['blue-white-swap-strobe']
            },
            pars: {
                intense: ['pars-red-yellow-strobe', 'pars-blue-purple-strobe']
            },
        }
    },
    strobes: {
        slow:['main-lights-strobe-slow', 'middle-lights-strobe-slow'],
        fast:['main-lights-strobe-fast', 'middle-lights-strobe-fast'],
    }
}

class LightingManager {
    constructor() {
        this.bpm = 0;
        this.bpmTimestamp = 0;
        this.lightingMood = '';
        this.buttonsPressed = [];
        this.client = new net.Socket();
        this.host = 'localhost'; // Replace with your server's IP or hostname
        this.port = 7348; // Replace with your server's port
        this.previousMood = 'silence';
        this.previousFastMoodChange = 'NONE';
        // bpm related values
        this.bpmPulseStartTimer = null;
        this.bpmPulseIntervalTimer = null;
        this.previousBpm = 0;
        this.previousBeatTime = 0;
        this.startedBpmSync = false;
        this.updateBpm = false;
        this.pulseStart = 0;
        this.pulseInterval = 0;
        this.prevTime = 0;
        this.themes = [
            'red',
            'orange',
            'blue'
        ];
        this.themesCounter = 0;

        this.lightingActor = new LightingStateMachine(this.actions());
    }

    // Function to set sudden lighting mood
    setSuddenLightingMood(mood) {
        if (typeof mood === 'string') {
            this.lightingMood = mood;
            console.log(`Sudden Lighting Mood set to ${mood}`);
        } else {
            console.error('Invalid mood value');
        }
    }

    // Function to set general lighting mood
    setLightingMood(options) {
        console.log('options', options);
        const mood = options.mood;
        const fastMoodChange = options.fastMoodChange;
        if (mood === this.previousMood && fastMoodChange === this.previousFastMoodChange) return;

        this.previousMood = mood;
        this.previousFastMoodChange = fastMoodChange;

        if (fastMoodChange === 'INTENSE_RISE') {
            this.lightingActor.send({ type: 'INTENSE_RISE'});
            if(this.themesCounter === 2) {
                this.themesCounter = 0;
            } else {
                this.themesCounter++;
            }
            return;
        } else if (fastMoodChange === 'INTENSE_FALL') {
            this.lightingActor.send({ type: 'INTENSE_FALL'});
            return;
        }

        switch(mood) {
            case 'silence':
                this.lightingActor.send({ type: 'SILENCE'});
                break;
            case 'intro':
                this.lightingActor.send({ type: 'INTRO'});
                break;
            case 'intro-intense':
                this.lightingActor.send({ type: 'INTRO_INTENSE'});
                break;
            case 'buildup':
                this.lightingActor.send({ type: 'BUILDUP_FAST'});
                break;
            case 'buildup-fast':
                this.lightingActor.send({ type: 'BUILDUP_FAST'});
                break;
            case 'breakdown':
                this.lightingActor.send({ type: 'BREAKDOWN'});
                break;
            case 'breakdown-intense':
                this.lightingActor.send({ type: 'BREAKDOWN_INTENSE'});
                break;
        }
        if (typeof mood === 'string') {
            this.lightingMood = mood;
            console.log(`Lighting Mood set to ${mood}`);
        } else {
            console.error('Invalid mood value');
        }
    }

    addToPressedButtons(buttons) {
        const toRemove = this.buttonsPressed.filter(button => !buttons.includes(button));

        const toPress = [];

        buttons.forEach(name => {
            if (!this.buttonsPressed.includes(name)) {
                toPress.push(name);
            }
        });

        this.releaseButtons(toRemove);
        this.pressButtons(toPress);
    }

    setBpm (options) {
        if (options.bpm < 100) return;
        if (options.beatTime < 1) return;
        if (options.bpm === this.previousBpm && options.beatTime - this.previousBeatTime < 10000) return;

        this.previousBpm = options.bpm;
        this.previousBeatTime = options.beatTime;

        this.pulseInterval = this.calculatePulseInterval(options.bpm);
        this.pulseStart = this.calculatePulseStart(this.pulseInterval, options.beatTime);

        if (!this.startedBpmSync) {
            this.startedBpmSync = true;
            this.startBpmSync();
        } else {
            this.updateBpm = true;
        }
    }

    startBpmSync() {
        console.log('startBpmSync()');



        console.log('pulseInterval', this.pulseInterval);
        console.log('puleStart', this.pulseStart);

        const pulseStart = this.pulseStart;
        const pulseInterval = this.pulseInterval;

        this.bpmPulseStartTimer = setTimeout(() => {
            // console.log('timeout1');
            this.bpmPulseIntervalTimer = setInterval(() => {
                // console.log('timeout2');

                if (this.updateBpm) {
                    console.log('UPDATING BPM!!!!');
                    clearInterval(this.bpmPulseStartTimer);
                    clearInterval(this.bpmPulseIntervalTimer);

                    this.updateBpm = false;
                    this.startBpmSync();
                } else {
                    this.kickLightingBpm();
                }
            }, pulseInterval);
        }, pulseStart);
    }

    calculatePulseInterval(bpm) {
        return 60000 / bpm;
    }

    calculatePulseStart(pulseInterval, beatTime) {
        const currentTimeMillis = Date.now();
        console.log('currentTimeMillis', currentTimeMillis);
        console.log('beat time', beatTime);
        let pulseStart = beatTime;
        while(pulseStart <= currentTimeMillis) {
            console.log('pulseStart', pulseStart);
            pulseStart += pulseInterval
        }

        console.log('pulse start:', pulseStart - currentTimeMillis);
        return pulseStart - currentTimeMillis;
    }

    kickLightingBpm() {
        const time = new Date();
        const timeDiff = time - this.prevTime;
        this.prevTime = time;
        // console.log('BPM KICK!!!', timeDiff);
        this.sendMessage('BPM_TAP')
    }

    sendMessage(message) {
        // console.log('SENDING', message)
        this.client.write(`${message}\r\n`);
    }

    releaseButtons(buttons) {
        for (const button of buttons) {
            this.sendMessage(`BUTTON_RELEASE|${button}\r\n`)
            // console.log('before', this.buttonsPressed);
            this.buttonsPressed = this.buttonsPressed.filter(btn => btn !== button);
            // console.log('after', this.buttonsPressed);

        }
    }
    releaseAllButtons() {
       this.releaseButtons(this.buttonsPressed);
    }

    pressButtons(buttons) {
        for (const button of buttons) {
            this.sendMessage(`BUTTON_PRESS|${button}\r\n`)
            this.buttonsPressed.push(button);
        }
    }

    connectToLightingController(username, password) {
        return new Promise((resolve, reject) => {
            this.client.connect(this.port, this.host, () => {
                console.log('Connected to server');

                this.client.write(`HELLO|${username}|${password}\r\n`);

                resolve();
            });

            this.client.on('data', (data) => {
                console.log('Received: ' + data);
                // this.client.destroy(); // Close the connection after receiving the response
            });

            this.client.on('close', (err) => {
                console.log('Connection closed');
            });

            this.client.on('error', (err) => {
                console.error('Error: ' + err.message);
                return reject(Error('Connection error'))
            });
        });
    }

    getRandom(items) {
        if (!Array.isArray(items) || items.length === 0) {
            throw new Error("Input must be a non-empty array");
        }
        const randomIndex = Math.floor(Math.random() * items.length);
        return items[randomIndex];
    }
    actions() {
        return {
            actions: {
                setLightsToIdle: () => {
                    console.log('ACTION:','setLightsToIdle');
                    this.releaseAllButtons();
                },
                setLightingMoodToSlow: () => {
                    console.log('ACTION:','setLightingMoodToSlow');
                    this.addToPressedButtons([this.getRandom(lightingButtons.movements.slow), ...lightingButtons.themes[this.themes[this.themesCounter]].patterns.slow]);
                },
                setLightingMoodToMedium: () => {
                    console.log('ACTION:','setLightingMoodToMedium');
                    this.addToPressedButtons([this.getRandom(lightingButtons.movements.slow), ...lightingButtons.themes[this.themes[this.themesCounter]].patterns.still]);
                },
                setLightingMoodToBuildup: () => {
                    console.log('ACTION:','setLightingMoodToBuildup');
                    this.addToPressedButtons([this.getRandom(lightingButtons.movements.slow), ...lightingButtons.strobes.slow]);
                },
                setLightingMoodToIntenseBuildup: () => {
                    console.log('ACTION:','setLightingMoodToIntenseBuildup');
                    this.addToPressedButtons([this.getRandom(lightingButtons.movements.slow), ...lightingButtons.strobes.fast]);
                },
                setLightingMoodToBreakdown: () => {
                    console.log('ACTION:','setLightingMoodToBreakdown');
                    this.addToPressedButtons([this.getRandom(lightingButtons.movements.slow), ...lightingButtons.themes[this.themes[this.themesCounter]].patterns.intense, ...lightingButtons.themes[this.themes[this.themesCounter]].pars.intense]);
                },
                setLightingMoodToIntenseBreakdown: () => {
                    console.log('ACTION:','setLightingMoodToIntenseBreakdown');
                    this.addToPressedButtons([this.getRandom(lightingButtons.movements.slow), ...lightingButtons.themes[this.themes[this.themesCounter]].patterns.intense, ...lightingButtons.themes[this.themes[this.themesCounter]].pars.intense]);
                },
                setLightingMoodToDramaticRise: () => {
                    console.log('ACTION:','setLightingMoodToDramaticRise!!!!!!!!!!');
                    this.addToPressedButtons([this.getRandom(lightingButtons.movements.slow), ...lightingButtons.strobes.fast]);
                },
                setLightingMoodToDramaticFall: () => {
                    console.log('ACTION:','setLightingMoodToDramaticFall!!!!!!!');
                    this.addToPressedButtons([this.getRandom(lightingButtons.movements.slow), ...lightingButtons.themes[this.themes[this.themesCounter]].patterns.still]);
                }
            }
        }
    }
}

module.exports = LightingManager;