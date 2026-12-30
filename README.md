# FreshFold Laundry Order Tracker

A website where customers of a small laundry shop place drop-off orders and check their status online.

**Live site:** https://savageongithub.github.io/laundry-tracker/

## Problem
Customers often have to call or visit to find out whether their clothes are ready.

## Features
- Place an order and get an estimated price and order code
- Track an order using the code
- Staff view orders and update their status using a PIN
- Input checks in the browser and the database

## Built with
HTML, CSS, JavaScript, Supabase and GitHub Pages

## Setup
1. Create a Supabase project.
2. Run the SQL in `database.sql` and set your own staff PIN.
3. Put your Project URL and publishable key in `app.js`.
4. Open `index.html` or deploy with GitHub Pages.

## Security
Row Level Security blocks direct access to the tables. The website uses four database functions, and the staff PIN is stored hashed.

## Limitations
- No limit on wrong PIN attempts
- No protection against fake orders
- Short order codes could be guessed (they reveal only the status)

## AI use
 AI assistant (Claude) helped plan the project and generate some small parts of the HTML, CSS, JavaScript, SQL codes used and this is the README.
