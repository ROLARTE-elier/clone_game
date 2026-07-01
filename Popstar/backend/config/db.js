// MySQL 连接配置示例，当前仅保留接口结构，未真正初始化数据库连接。
// 后续可根据项目的数据库账号、密码和库名补充。

export default {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'popstar_db'
}
