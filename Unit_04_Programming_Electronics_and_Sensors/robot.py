"""robot.py -- COMPUTER STAND-IN for the class robot library.

Put this file in the SAME FOLDER as your programs on the computer.
Then, with Thonny on "Local Python 3", press F5 to check your program
without the robot: nothing moves, the distances are pretend, and each
robot command prints what the real robot would do.

It catches what the real robot would catch:
  * a misspelled function name (DriveS, drivespd)    -> NameError
  * the wrong number of values (DriveSpd(20))         -> TypeError
  * a robot command before RobotStart()               -> RuntimeError

NEVER save this file on the Pico. The Pico would use it instead of the
real library in /lib, and your robot would not move.
"""
import sys as _sys
import time as _time

if _sys.implementation.name == "micropython":
    raise ImportError("This robot.py is the COMPUTER stand-in. Delete /robot.py "
                      "from the Pico so it uses the real library in /lib.")

__all__ = ["RobotStart", "RightMtrSpd", "LeftMtrSpd", "DriveSpd", "Stop",
           "FwdDist", "RightDist", "LeftDist", "RightMtrAct", "LeftMtrAct",
           "Wait", "RobotStatus"]

_started = False
_left = 0
_right = 0
_PRETEND = {"front": 50.0, "left": 30.0, "right": 30.0}   # pretend distances, cm
_MAX = 100                                                # same cap as the robot


def _check():
    if not _started:
        raise RuntimeError("Call RobotStart() first (at the top of your program).")


def _speed(name, value):
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise TypeError("%s needs a number of cm/s, not %r" % (name, value))
    return max(-_MAX, min(_MAX, value))


def _describe(value):
    if value > 0:
        return "forward %g" % value
    if value < 0:
        return "back %g" % -value
    return "stopped"


def _show(what):
    print("[robot] %s -> left wheel %s, right wheel %s"
          % (what, _describe(_left), _describe(_right)))


def RobotStart():
    """Start the robot. Call it once, before anything else."""
    global _started
    if _started:
        print("RobotStart(): already started.")
        return
    _started = True
    print("Robot ready. (STAND-IN on this computer: nothing moves, distances are pretend.)")


def RightMtrSpd(cms):
    """Right wheel speed in cm/s (+ forward, - back)."""
    global _right
    _check()
    _right = _speed("RightMtrSpd", cms)
    _show("RightMtrSpd(%r)" % cms)


def LeftMtrSpd(cms):
    """Left wheel speed in cm/s (+ forward, - back)."""
    global _left
    _check()
    _left = _speed("LeftMtrSpd", cms)
    _show("LeftMtrSpd(%r)" % cms)


def DriveSpd(left, right):
    """Both wheels at once, LEFT first, then RIGHT (cm/s)."""
    global _left, _right
    _check()
    _left = _speed("DriveSpd", left)
    _right = _speed("DriveSpd", right)
    _show("DriveSpd(%r, %r)" % (left, right))


def Stop():
    """Both wheels to 0."""
    global _left, _right
    _check()
    _left = _right = 0
    _show("Stop()")


def RightMtrAct():
    """Right wheel's actual speed. The stand-in returns the speed you asked for."""
    _check()
    return float(_right)


def LeftMtrAct():
    """Left wheel's actual speed. The stand-in returns the speed you asked for."""
    _check()
    return float(_left)


def FwdDist():
    """Pretend distance ahead, cm."""
    _check()
    return _PRETEND["front"]


def RightDist():
    """Pretend distance to the right, cm."""
    _check()
    return _PRETEND["right"]


def LeftDist():
    """Pretend distance to the left, cm."""
    _check()
    return _PRETEND["left"]


def Wait(ms):
    """Pause for ms milliseconds (really waits, so loops run at the real speed)."""
    _check()
    if isinstance(ms, bool) or not isinstance(ms, (int, float)) or ms < 0:
        raise TypeError("Wait needs a number of milliseconds, not %r" % (ms,))
    _time.sleep(ms / 1000)


def RobotStatus():
    """One line describing the robot, for print(RobotStatus())."""
    _check()
    return ("STAND-IN  front %.1f  left %.1f  right %.1f cm  |  wheels L %g  R %g cm/s"
            % (_PRETEND["front"], _PRETEND["left"], _PRETEND["right"], _left, _right))
