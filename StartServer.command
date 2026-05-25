#!/bin/bash

# Change the working directory to the folder containing this script, then go into ntangle
cd "$(dirname "$0")/ntangle" || exit

# Check if npm is installed
if ! command -v npm &> /dev/null
then
    echo "Error: Node.js and npm are required but not found."
    echo "Please download and install Node.js from https://nodejs.org/"
    echo ""
    read -n 1 -s -r -p "Press any key to exit..."
    exit 1
fi

echo "============================================="
echo "        Ntangle Setup & Start             "
echo "============================================="

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "First-time setup: Installing dependencies..."
    npm install
    echo "Install complete!"
    echo "---------------------------------------------"
fi

echo "Starting server..."
# Run the node app
node server.js
