const { createMachine, createActor} = require('xstate');
const config = require('./config')

class LightingStateMachine {
    stateMachine = null;
    actions = null;

    constructor(actions) {
        this.stateMachine = createMachine(config, actions);

         return createActor(this.stateMachine).start();
    }
}

module.exports = LightingStateMachine;