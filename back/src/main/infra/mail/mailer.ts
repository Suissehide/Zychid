import { createTransport } from 'nodemailer'

import type { Config } from '../../application/config'

export type SendMail = (mail: {
  to: string
  subject: string
  text: string
}) => Promise<void>

export function createMailer({
  smtpUrl,
  from,
}: NonNullable<Config['mail']>): SendMail {
  const transport = createTransport(smtpUrl)
  return async (mail) => {
    await transport.sendMail({ from, ...mail })
  }
}
