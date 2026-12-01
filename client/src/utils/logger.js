const vietnamDateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Ho_Chi_Minh",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

export function getVietnamTimestamp(date = new Date()) {
  const parts = Object.fromEntries(
    vietnamDateTimeFormatter
      .formatToParts(date)
      .filter(({ type }) => type !== "literal")
      .map(({ type, value }) => [type, value]),
  );

  return `${parts.day}/${parts.month}/${parts.year} ${parts.hour}:${parts.minute}:${parts.second}`;
}

export function installTimestampedConsole() {
  if (console.__goDonkeyTimestampLoggerInstalled) {
    return;
  }

  for (const level of ["log", "info", "warn", "error", "debug"]) {
    const original = console[level];

    console[level] = (...args) => {
      original.apply(console, [`[${getVietnamTimestamp()}]`, ...args]);
    };
  }

  console.__goDonkeyTimestampLoggerInstalled = true;
}
