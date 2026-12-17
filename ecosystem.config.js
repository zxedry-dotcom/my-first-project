module.exports = {
  apps: [
    {
      name: 'rorng-khmer-shop',
      script: 'server.js',
      cwd: __dirname,
      instances: 1,
      autorestart: true,
      max_restarts: 20,
      watch: false,
      env: {
        NODE_ENV: 'production',
        PORT: process.env.PORT || 3000,
        DATA_DIR: process.env.DATA_DIR || '/data/db',
        UPLOAD_ROOT: process.env.UPLOAD_ROOT || '/data/uploads',
        FFMPEG_PATH: process.env.FFMPEG_PATH || ''
      }
    }
  ]
};
