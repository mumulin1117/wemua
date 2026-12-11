export default {
  testDir: '/Users/linqian/Documents/wemua/h5/tests',
  outputDir: '/Users/linqian/Documents/wemua/docs/verification/p7a-20261201/full-final/results',
  workers: 4,
  reporter: [['list'], ['json', { outputFile: '/Users/linqian/Documents/wemua/docs/verification/p7a-20261201/full-final/report.json' }]],
  timeout: 30000,
  use: { browserName: 'webkit', baseURL: 'http://127.0.0.1:4189', trace: 'retain-on-failure' },
  webServer: { command: 'npm run preview -- --port 4189 --strictPort', cwd: '/Users/linqian/Documents/wemua/h5', url: 'http://127.0.0.1:4189', reuseExistingServer: false },
};
