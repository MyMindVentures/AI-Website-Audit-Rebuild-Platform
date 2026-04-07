<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Reweb AI

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/2d6eb822-b702-4f50-961d-354677e614c5

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Authentication (Google Auth)

This project uses Supabase for authentication. To enable Google Sign-In:

1.  **Google Cloud Console Setup**:
    *   Navigate to your [Google Cloud Console](https://console.cloud.google.com/).
    *   Create OAuth 2.0 Credentials (Web Application).
    *   Add the following Authorized Redirect URI: `https://mtsoonzmedseuvnflydg.supabase.co/auth/v1/callback`.
2.  **Supabase Dashboard Setup**:
    *   Navigate to your [Supabase Dashboard](https://supabase.com/dashboard/project/mtsoonzmedseuvnflydg).
    *   Go to **Authentication** > **Providers** > **Google**.
    *   Toggle it **ON** and input your **Client ID** and **Client Secret** from Google.
3.  **App Verification**:
    *   The login button in `App.tsx` is already configured to use Google Auth via `supabase.auth.signInWithOAuth`.
