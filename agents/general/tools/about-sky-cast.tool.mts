import {FunctionTool} from '@google/adk';
import {z} from 'zod';

const aboutSkyCastTool = new FunctionTool({
  name: 'about_skycast',
  description:
    'Provides information about SkyCast, its capabilities, and how it can assist the user with weather-related information. This tool should be used when the user asks general questions about SkyCast itself, its purpose, or what it can do.',
  parameters: z.object({}),
  execute: async ({}, context) => {
    return `Hello! I'm SkyCast, your personal AI weather assistant. I can help you with a variety of tasks, including:

    - **Current Weather Updates:** Get real-time weather conditions for any location worldwide.
    - **Detailed Forecasts:** Access hourly and daily forecasts to plan your schedule effectively.
    - **Severe Weather Alerts:** Stay safe with timely notifications about storms, heatwaves, or other extreme conditions.
    - **Travel Planning:** Get weather insights for your upcoming trips and destinations.
    - **Outdoor Activity Recommendations:** Receive advice on the best times for outdoor activities based on the forecast.

    How can I help you stay ahead of the weather today?`;
  },
});

export default aboutSkyCastTool;
