import socket
import time
import random

HOST = "127.0.0.1"  # The server's hostname or IP address
PORT = 7348  # The port used by the server

UNCONFIRMED_TRANSITION = 'unconfirmed'
CONFIRMED_TRANSITION = 'confirmed'

SILENCE = 'silence'
INTRO = 'intro'
INTRO_INTENSE = 'intro-intense'
BUILDUP_SLOW = 'buildup-slow'
BUILDUP_FAST = 'buildup-fast'
BREAKDOWN = 'breakdown'
BREAKDOWN_INTENSE = 'breakdown-intense'

response_check_counter = 0

pressed_buttons = []

transition_unconfirmed_modes = [
    ['main-red-orange-shifted-fast', 'middle-red-orange-shifted-fast'],
]

sudden_rise_modes = [
    ['main-lights-strobe-fast', 'middle-lights-strobe-fast'],
]

sudden_fall_modes = [
    ['red-white-shifted'],
]

intro_modes = [
    ['all-move-slow', 'red-white-shifted'],
]

intro_intense_modes = [
    ['all-move-fast-shifted', 'red-white-shifted'],
]

buildup_slow_modes = [
    ['middle-lights-strobe-fast'],
]

buildup_fast_modes = [
    ['main-lights-strobe-fast', 'middle-lights-strobe-fast'],
]
breakdown_modes = [
    ['all-left-and-right', 'red-white-swap'],
    ['all-up-and-down', 'red-white-swap'],
]

breakdown_intense_modes = [
    ['all-left-and-right', 'red-white-swap-strobe', 'pars-red-yellow-strobe'],
    ['all-up-and-down', 'red-white-swap-strobe', 'pars-red-yellow-strobe'],
]

current_state = UNCONFIRMED_TRANSITION

current_lighting_mode = ""
current_color_theme = 0


def set_lighting_mode(mode, fast_mood_change):
    global current_state
    global current_lighting_mode
    global current_color_theme
    buttons = ""
    skip_release_all = False
    if mode == current_lighting_mode and current_state == CONFIRMED_TRANSITION:
        return
    if mode == current_lighting_mode and current_state == UNCONFIRMED_TRANSITION:
        current_state = CONFIRMED_TRANSITION
    if mode != current_lighting_mode:
        current_state = UNCONFIRMED_TRANSITION
    # if mode == INTRO and current_lighting_mode == INTRO_INTENSE:
    #     return
    # if mode == BREAKDOWN and current_lighting_mode == BREAKDOWN_INTENSE:
    #     return

    current_lighting_mode = mode

    # if fast_mood_change == 'INTENSE_RISE':
    #     print('RIIIIIIISE!!!!!')
    #     index = random.randint(0, (len(sudden_rise_modes) - 1))
    #     buttons = sudden_rise_modes[index]
    #     skip_release_all = True
    # elif fast_mood_change == 'INTENSE_FALL':
    #     print('FAAAAAALLLLLL-----')
        # index = random.randint(0, (len(sudden_fall_modes) - 1))
        # buttons = sudden_fall_modes[index]
    if current_state == UNCONFIRMED_TRANSITION and current_lighting_mode != BUILDUP_SLOW and current_lighting_mode != BUILDUP_FAST:
        index = random.randint(0, (len(transition_unconfirmed_modes) - 1))
        buttons = transition_unconfirmed_modes[index]
        skip_release_all = True
    elif mode == SILENCE:
        buttons = ["release-all"]
    elif mode == INTRO:
        index = random.randint(0, (len(intro_modes) - 1))
        buttons = intro_modes[index]
    elif mode == INTRO_INTENSE:
        index = random.randint(0, (len(intro_intense_modes) - 1))
        buttons = intro_modes[index]
    elif mode == BUILDUP_SLOW:
        skip_release_all = True
        index = random.randint(0, (len(buildup_slow_modes) - 1))
        buttons = buildup_slow_modes[index]
    elif mode == BUILDUP_FAST:
        skip_release_all = True
        index = random.randint(0, (len(buildup_fast_modes) - 1))
        buttons = buildup_fast_modes[index]
    elif mode == BREAKDOWN:
        index = random.randint(0, (len(breakdown_modes) - 1))
        buttons = breakdown_modes[index]
    elif mode == BREAKDOWN_INTENSE:
        index = random.randint(0, (len(breakdown_intense_modes) - 1))
        buttons = breakdown_intense_modes[index]

    if not skip_release_all:
        release_unwanted_buttons(buttons)
    time.sleep(0.05)
    press_buttons(buttons)


def release_all_buttons():
    global pressed_buttons
    for button in pressed_buttons:
        release_button(button)
    pressed_buttons = []


def release_unwanted_buttons(wanted_buttons):
    global pressed_buttons
    buttons_to_release = pressed_buttons.copy()

    for button in wanted_buttons:
        try:
            buttons_to_release.remove(button)
        except ValueError:
            pass
            # print("{} Not found to remove from {}".format(button, pressed_buttons))

    for button_to_release in buttons_to_release:
        release_button(button_to_release)
        pressed_buttons.remove(button_to_release)


def press_button(button):
    global pressed_buttons
    message = "BUTTON_PRESS|{}\r\n".format(button)
    send_to_controller(message)

    pressed_buttons.append(button)

    pressed_buttons = unique(pressed_buttons)


def press_buttons(buttons):
    for button in buttons:
        press_button(button)


def release_button(button):
    message = "BUTTON_RELEASE|{}\r\n".format(button)
    send_to_controller(message)


def send_to_controller(message):
    global response_check_counter
    # print("To Controller: {}".format(message))
    controller_s.sendall(message.encode())

    # ignoring check for responses since we expect no more than 2
    if response_check_counter > 1:
        pass

    try:
        controller_s.settimeout(0.05)
        received_data = controller_s.recv(1024)
        response_check_counter = response_check_counter + 1
        print(f"Received {received_data!r}")
    except:
        pass
        # print('Response timeout')


def connect_to_controller(name, password):
    global controller_s
    controller_s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    controller_s.connect((HOST, PORT))

    send_to_controller("HELLO|{}|{}\r\n".format(name, password))

    # controller_s.sendall("HELLO|{}|{}\r\n".format(name, password).encode())
    # controller_s.sendall(b"HELLO|AI-Controller|test\r\n")
    # received_data = controller_s.recv(1024)

    # print(f"Received {received_data!r}")


def unique(list1):
    # initialize a null list
    unique_list = []

    # traverse for all elements
    for x in list1:
        # check if exists in unique_list or not
        if x not in unique_list:
            unique_list.append(x)

    return unique_list
