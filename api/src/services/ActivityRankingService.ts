import { WeatherForecast } from './OpenMeteoService';
import { ActivityType, ActivityRankingSchema } from '../schemas/ActivityRankingSchema';

export class ActivityRankingService {
  /**
   * Calculate activity rankings based on weather forecast
   */
  calculateRankings(forecast: WeatherForecast): ActivityRankingSchema[] {
    const avgTemp = (forecast.maxTemperature + forecast.minTemperature) / 2;
    const hasPrecipitation = forecast.precipitation > 0;
    const isCold = avgTemp < 5; // Celsius
    const isVeryCold = avgTemp < 0;
    const isWarm = avgTemp >= 15 && avgTemp < 30;
    const isHot = avgTemp >= 30;
    const isWet = forecast.precipitation > 5; // mm
    const isClearWeather = forecast.weatherCode < 3; // Clear or mostly clear

    const rankings: ActivityRankingSchema[] = [];

    // Skiing - best in cold conditions with snow
    const skiingScore = this.calculateSkiingScore(avgTemp, hasPrecipitation, isVeryCold);
    rankings.push({
      activityType: ActivityType.SKIING,
      score: skiingScore,
      recommendation: skiingScore >= 7 ? 'Excellent' : skiingScore >= 5 ? 'Good' : skiingScore >= 3 ? 'Fair' : 'Poor',
      reason: this.getSkiingReason(avgTemp, hasPrecipitation, isVeryCold),
    });

    // Surfing - best in warm weather, need waves (approximated by clear weather)
    const surfingScore = this.calculateSurfingScore(avgTemp, isWarm, isHot, isClearWeather, isWet);

    // would ideally check coastline to see if has beaches and possibly wave reports...
    rankings.push({
      activityType: ActivityType.SURFING,
      score: surfingScore,
      recommendation: surfingScore >= 7 ? 'Excellent' : surfingScore >= 5 ? 'Good' : surfingScore >= 3 ? 'Fair' : 'Poor',
      reason: this.getSurfingReason(avgTemp, isWarm, isClearWeather, isWet),
    });

    // Indoor sightseeing - good in bad weather
    const indoorScore = this.calculateIndoorScore(isWet, isCold, isHot, avgTemp);
    rankings.push({
      activityType: ActivityType.INDOOR_SIGHTSEEING,
      score: indoorScore,
      recommendation: indoorScore >= 7 ? 'Excellent' : indoorScore >= 5 ? 'Good' : indoorScore >= 3 ? 'Fair' : 'Poor',
      reason: this.getIndoorReason(isWet, isCold, isHot),
    });

    // Outdoor sightseeing - best in pleasant weather
    const outdoorScore = this.calculateOutdoorScore(avgTemp, isWet, isClearWeather, isWarm);
    rankings.push({
      activityType: ActivityType.OUTDOOR_SIGHTSEEING,
      score: outdoorScore,
      recommendation: outdoorScore >= 7 ? 'Excellent' : outdoorScore >= 5 ? 'Good' : outdoorScore >= 3 ? 'Fair' : 'Poor',
      reason: this.getOutdoorReason(avgTemp, isWet, isClearWeather),
    });

    // Sort by score descending
    return rankings.sort((a, b) => b.score - a.score);
  }

  private calculateSkiingScore(avgTemp: number, hasPrecipitation: boolean, isVeryCold: boolean): number {
    let score = 0;

    // Temperature: colder is better for skiing
    if (isVeryCold) score += 4;
    else if (avgTemp < 5) score += 3;
    else if (avgTemp < 10) score += 2;
    else if (avgTemp < 15) score += 1;

    // Precipitation (snow) is good for skiing
    if (hasPrecipitation && avgTemp < 5) score += 3;
    else if (hasPrecipitation) score += 1;

    // Penalty for warm weather
    if (avgTemp > 15) score -= 2;

    return Math.max(0, Math.min(10, score));
  }

  private calculateSurfingScore(
    avgTemp: number,
    isWarm: boolean,
    isHot: boolean,
    isClearWeather: boolean,
    isWet: boolean
  ): number {
    let score = 0;

    // Temperature: warm is best
    if (isWarm) score += 3;
    else if (isHot) score += 2;
    else if (avgTemp >= 10) score += 1;

    // Clear weather is good (assumed better waves)
    if (isClearWeather) score += 2;

    // Penalty for cold or wet conditions
    if (avgTemp < 10) score -= 2;
    if (isWet) score -= 1;

    return Math.max(0, Math.min(10, score));
  }

  private calculateIndoorScore(isWet: boolean, isCold: boolean, isHot: boolean, avgTemp: number): number {
    let score = 5; // Base score - indoor is always viable

    // Better when weather is bad
    if (isWet) score += 2;
    if (isCold) score += 2;
    if (isHot) score += 1;

    // Still viable in good weather (just less ideal)
    return Math.max(0, Math.min(10, score));
  }

  private calculateOutdoorScore(avgTemp: number, isWet: boolean, isClearWeather: boolean, isWarm: boolean): number {
    let score = 0;

    // Temperature: pleasant is best
    if (isWarm && !isWet) score += 4;
    else if (avgTemp >= 10 && avgTemp < 20 && !isWet) score += 3;
    else if (avgTemp >= 5 && avgTemp < 25) score += 2;

    // Clear weather is essential
    if (isClearWeather) score += 2;

    // Penalty for precipitation
    if (isWet) score -= 3;
    else if (avgTemp > 25) score -= 1; // Too hot
    else if (avgTemp < 5) score -= 1; // Too cold

    return Math.max(0, Math.min(10, score));
  }

  private getSkiingReason(avgTemp: number, hasPrecipitation: boolean, isVeryCold: boolean): string {
    if (isVeryCold && hasPrecipitation) return 'Perfect conditions with snow and freezing temperatures';
    if (isVeryCold) return 'Very cold conditions, ideal for skiing';
    if (avgTemp < 5 && hasPrecipitation) return 'Cold with precipitation, good for skiing';
    if (avgTemp < 5) return 'Cold enough for skiing';
    if (avgTemp >= 15) return 'Too warm for skiing';
    return 'Marginal conditions for skiing';
  }

  private getSurfingReason(avgTemp: number, isWarm: boolean, isClearWeather: boolean, isWet: boolean): string {
    if (isWarm && isClearWeather) return 'Warm weather and clear conditions, great for surfing';
    if (isWarm) return 'Warm enough for surfing';
    if (avgTemp < 10) return 'Too cold for comfortable surfing';
    if (isWet) return 'Wet conditions may affect visibility';
    return 'Decent conditions for surfing';
  }

  private getIndoorReason(isWet: boolean, isCold: boolean, isHot: boolean): string {
    if (isWet || isCold) return 'Ideal for indoor activities due to weather conditions';
    if (isHot) return 'Good option to escape the heat';
    return 'Always a reliable option regardless of weather';
  }

  private getOutdoorReason(avgTemp: number, isWet: boolean, isClearWeather: boolean): string {
    if (isWet) return 'Not ideal due to precipitation';
    if (isClearWeather && avgTemp >= 10 && avgTemp < 25) return 'Perfect weather for outdoor sightseeing';
    if (isClearWeather) return 'Clear weather, good for outdoor activities';
    if (avgTemp > 25) return 'Hot conditions, consider early morning or evening';
    if (avgTemp < 5) return 'Cold conditions, dress warmly';
    return 'Fair conditions for outdoor sightseeing';
  }
}
