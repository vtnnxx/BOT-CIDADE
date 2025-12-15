const { createPool } = require('mysql2/promise');

const mysql = require("mysql2/promise");

module.exports = {
    pool: mysql.createPool({
        host: "127.0.0.1",
        user: "botzin",
        password: "1234",
        database: "vrp",
        port: 3306,
    })
};