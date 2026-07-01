export const login = (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ message: '邮箱和密码不能为空' })
  }

  // 这里保留 MySQL 接口，后续可以接入真正的数据库查询
  return res.json({
    success: true,
    message: '登录接口已生效。此处仅为演示，后端未连接真实数据库。',
    data: {
      email,
      note: '请将此接口与 MySQL 数据库查询逻辑对接。'
    }
  })
}

export const forgotPassword = (req, res) => {
  const { email } = req.body

  if (!email) {
    return res.status(400).json({ message: '请输入要找回的邮箱' })
  }

  return res.json({
    success: true,
    message: `重置密码接口已生效。已向 ${email} 发送重置链接（示例响应）。`,
    data: {
      email
    }
  })
}
