import { describe, expect, it } from "vitest";
import cloudMoon from "@/assets/icons/weather/cloud-moon.svg";
import cloudRain from "@/assets/icons/weather/cloud-rain.svg";
import cloudSun from "@/assets/icons/weather/cloud-sun.svg";
import cloud from "@/assets/icons/weather/cloud.svg";
import moon from "@/assets/icons/weather/moon.svg";
import snowflake from "@/assets/icons/weather/snowflake.svg";
import sun from "@/assets/icons/weather/sun.svg";
import wind from "@/assets/icons/weather/wind.svg";
import zap from "@/assets/icons/weather/zap.svg";
import { describeWeather } from "./weatherApi";

describe("describeWeather", () => {
  it.each([
    [0, true, "clear", sun],
    [0, false, "clear", moon],
    [2, true, "partly cloudy", cloudSun],
    [2, false, "partly cloudy", cloudMoon],
    [3, true, "overcast", cloud],
    [45, true, "fog", wind],
    [53, true, "drizzle", cloudRain],
    [63, true, "rain", cloudRain],
    [81, true, "rain", cloudRain],
    [73, true, "snow", snowflake],
    [86, true, "snow", snowflake],
    [95, true, "thunderstorm", zap],
    [42, true, "unknown", cloud],
  ])("code %i (day=%s) -> %s", (code, isDay, label, icon) => {
    expect(describeWeather(code, isDay)).toEqual({ label, icon });
  });
});
