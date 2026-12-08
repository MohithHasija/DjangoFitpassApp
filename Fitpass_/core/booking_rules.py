"""Rules for a valid session slot. No Django imports, so it can be tested on its own."""
import datetime as dt

FIRST_HOUR, LAST_HOUR = 6, 21        # sessions run 06:00 ... 21:00, every 30 minutes


def parse_slot(date_str, time_str, today):
    """Return (date, time) if the text is a real slot, otherwise None.
    `today` is passed in so the rule is easy to test."""
    try:
        day = dt.date.fromisoformat(date_str)
        slot = dt.time.fromisoformat(time_str)
    except (TypeError, ValueError):
        return None
    if slot.tzinfo is not None or slot.second or slot.microsecond or slot.minute not in (0, 30):
        return None
    if not (FIRST_HOUR <= slot.hour <= LAST_HOUR) or (slot.hour == LAST_HOUR and slot.minute):
        return None
    # a few days either side of "today" (the server and the phone may be in different time zones)
    if not (today - dt.timedelta(days=1) <= day <= today + dt.timedelta(days=5)):
        return None
    return day, slot
