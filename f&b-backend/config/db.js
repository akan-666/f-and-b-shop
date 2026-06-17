import mysql from "mysql2";
import { Kysely, MysqlDialect } from "kysely";

const db = new Kysely({
  dialect: new MysqlDialect({
    pool: mysql.createPool({
      host: "localhost",
      port: 3307, 
      user: "root",
      password: "",
      database: "f&b_shop",
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    }),
  }),
});

export default db;