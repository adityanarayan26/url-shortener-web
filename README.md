# URL Shortener

A simple and fast tool to shorten your long URLs.

**Live Demo:** [https://url-shortener-kohl-six.vercel.app](https://url-shortener-kohl-six.vercel.app)

## Overview

This application allows you to paste any long website link and instantly get a short, shareable URL. It is designed to be easy to use and provides basic tracking information.

## Link Shortener Features

- **Create Short Links:** Paste a long URL to generate a short 6-character code.
- **Copy to Clipboard:** Easily copy the new short link with one click.
- **Click Tracking:** See how many times each shortened link has been visited.
- **Recent History:** View a list of your recently created links.
- **Real-time Updates:** The list updates automatically when new links are added.

## Tech Stack

This project is built using:
- **Next.js** (Framework)
- **Supabase** (Database & Realtime)
- **Tailwind CSS** (Styling)
- **Shadcn/ui** (Components)

## Getting Started

To run this project locally:

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your `.env.local` with Supabase credentials.
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) in your browser.
