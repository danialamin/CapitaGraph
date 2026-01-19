# CapitaGraph

A Next.js application to visualize GDP per Capita (Nominal vs PPP) using World Bank data.

## Prerequisites

- Node.js (version 18 or later recommended)
- npm

## Setup Instructions

1.  **Install Dependencies:**
    Open a terminal in this folder and run:
    ```bash
    npm install
    ```

2.  **Run Development Server:**
    ```bash
    npm run dev
    ```

3.  **Open in Browser:**
    Navigate to [http://localhost:3000](http://localhost:3000) to view the application.

## Features

-   **Data Visualization:** Interactive line graphs comparing GDP per capita trends.
-   **Country Selection:** Search and select multiple countries to compare.
-   **Metric Toggle:** Switch between Nominal GDP (US$) and Purchasing Power Parity (PPP).
-   **Data Source:** Uses provided CSV datasets located in the `data/` directory.

## Project Structure

-   `app/`: Next.js App Router files.
-   `components/`: React Client Components (Charts).
-   `lib/`: Data parsing utilities.
-   `data/`: Raw CSV files.
