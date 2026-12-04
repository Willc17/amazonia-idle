export function environmentAt(now, area = 0) {
  const minute = Math.floor(Math.max(0, now) / 60000),
    hour = minute % 24,
    phase =
      hour < 5 || hour >= 21
        ? "night"
        : hour < 9
          ? "dawn"
          : hour < 17
            ? "day"
            : "dusk";
  const weather = ["clear", "breeze", "rain", "mist"][
    (Math.floor(minute / 6) + area) % 4
  ];
  return {
    hour,
    phase,
    weather,
    name: {
      clear: "Céu aberto",
      breeze: "Brisa no rio",
      rain: "Chuva passageira",
      mist: "Névoa da mata",
    }[weather],
    chance: weather === "rain" ? 0.02 : 0,
    description:
      weather === "rain"
        ? "+2 pontos de chance durante a chuva."
        : "Condições estáveis de pesca.",
    cycle: "Um dia visual dura24 minutos.",
  };
}
