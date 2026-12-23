const express = require('express');
const fs = require('fs');
const app = express();

app.use((req, res, next) => {
const agent = (req.headers['user-agent'] || '').replace(/,/g, '');
const time = new Date().toISOString();
const method=req.method;
const resource = req.originalUrl.replace(/,/g, '%2C');
const version = `HTTP/${req.httpVersion}`;
const status = 200;

const logEntry = `${agent},${time},${method},${resource},${version},${status}\n`;

console.log(logEntry.trim());

fs.appendFile('log.csv', logEntry, (error) => {
    if (error) {
        return next(error);
    }
    next();
});
});

app.get('/', (req, res) => {
res.status(200).send('ok');

});

app.get('/logs', (req, res) => {

fs.readFile('log.csv', 'utf8', (error, data) => {
    if (error) {
        return res.status(500).send('Unable to read logs');
    }
    const lines = data.trimEnd().split(/\r?\n/);
    const headers = lines.shift().split(',');
    const logs = lines.map(line => {
        const values = line.split(',');
        const log = {};

        headers.forEach((header, index) => {
            log[header] = values[index];
        });
        return log;
    });
    res.json(logs);
});
});

module.exports = app;
 