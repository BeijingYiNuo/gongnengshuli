import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  root: '.',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        resumes: resolve(__dirname, 'resumes.html'),
        'resume-detail': resolve(__dirname, 'resume-detail.html'),
        interviews: resolve(__dirname, 'interviews.html'),
        'interview-assistant': resolve(__dirname, 'interview-assistant.html'),
        reports: resolve(__dirname, 'reports.html'),
        results: resolve(__dirname, 'results.html'),
        review: resolve(__dirname, 'review.html'),
      }
    }
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  }
});
