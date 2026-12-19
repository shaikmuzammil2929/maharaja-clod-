import React from 'react';
import { Cloud, Cpu, Globe, HardDrive, Monitor, Server, Shield, Terminal, Users } from 'lucide-react';
import { HostingService } from '../types';

export const ServiceIcon: React.FC<{ name: HostingService['iconName']; className?: string }> = ({
  name,
  className = 'h-7 w-7 text-amber-400',
}) => {
  switch (name) {
    case 'linux':
      return <Terminal className={className} />;
    case 'windows':
      return <Cpu className={className} />;
    case 'rdp':
      return <Monitor className={className} />;
    case 'dedicated':
      return <Server className={className} />;
    case 'cloud':
      return <Cloud className={className} />;
    case 'reseller':
      return <Users className={className} />;
    case 'premium_ip':
      return <Shield className={className} />;
    case 'proxy_ip':
      return <Globe className={className} />;
    default:
      return <HardDrive className={className} />;
  }
};
