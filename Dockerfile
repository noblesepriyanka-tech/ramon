# Gunakan Node.js versi terbaru
FROM node:20

# Buat folder kerja di dalam container
WORKDIR /app

# Salin package.json dan install semua library
COPY package*.json ./
RUN npm install

# Salin seluruh kode aplikasi (server.js, worker-processor.js, index.html)
COPY . .

# Port standar untuk Hugging Face Spaces adalah 7860
ENV PORT=7860
EXPOSE 7860

# Jalankan server
CMD ["node", "server.js"]
