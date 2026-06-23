# Use lightweight official Node image
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies (only production if needed, but for simplicity install all)
RUN npm install

# Copy application source code
COPY . .

# Expose port
EXPOSE 5000

# Set environment variable
ENV NODE_ENV=production

# Run the app
CMD ["npm", "start"]
