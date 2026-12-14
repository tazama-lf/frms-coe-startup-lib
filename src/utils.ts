import { connect, type NatsConnection, type TlsOptions } from 'nats';
import { readFileSync } from 'node:fs';
import type { ILoggerService, IStartupConfig } from './interfaces';

export const getLogger = (config: IStartupConfig, loggerService?: ILoggerService): ILoggerService | Console => {
  if (loggerService) {
    return config.env === 'dev' || config.env === 'test' ? console : loggerService;
  } else {
    return console;
  }
};

const readNatsTlsFile = (path: string, envVar: string): string => {
  try {
    return readFileSync(path, 'utf8');
  } catch (cause) {
    throw new Error(`Unable to read TLS file at path "${path}" configured by ${envVar}`, { cause });
  }
};

export const getNatsTlsOptions = (
  config: Pick<IStartupConfig, 'natsAuthenticated' | 'natsCertificateAuthorityPath' | 'natsClientCertPath' | 'natsClientKeyPath'>,
  envPrefix: 'NATS' | 'DESTINATION_NATS',
): TlsOptions | undefined => {
  if (!config.natsAuthenticated) {
    return undefined;
  }

  return {
    ca: readNatsTlsFile(config.natsCertificateAuthorityPath, `${envPrefix}_CERTIFICATE_AUTHORITY_PATH`),
    cert: readNatsTlsFile(config.natsClientCertPath, `${envPrefix}_CLIENT_CERT_PATH`),
    key: readNatsTlsFile(config.natsClientKeyPath, `${envPrefix}_CLIENT_KEY_PATH`),
  };
};

export const connectToNats = async (servers: string, tlsOpts?: TlsOptions): Promise<NatsConnection> =>
  await connect({
    servers: [servers],
    ...(tlsOpts ? { tls: tlsOpts } : {}),
  });
