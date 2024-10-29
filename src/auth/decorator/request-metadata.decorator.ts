import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface RequestMetadata {
  ipAddress: string;
  userAgent: string;
}

// Helper function to convert IPv6 loopback (::1) to IPv4 (127.0.0.1)
function normalizeIpAddress(ipAddress: string): string {
  // Convert IPv6 loopback to IPv4 loopback
  if (ipAddress === '::1') {
    return '127.0.0.1';
  }

  // If it's an IPv4-mapped IPv6 address (e.g., ::ffff:192.168.1.1), extract the IPv4 part
  const ipv4Match = ipAddress.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (ipv4Match) {
    return ipv4Match[1];
  }

  return ipAddress; // Return the original IP if no conversion is needed
}

export const RequestMetadata = createParamDecorator((data: unknown, ctx: ExecutionContext): RequestMetadata => {
  const request = ctx.switchToHttp().getRequest();

  // Extract IP address and user agent from the request
  let ipAddress = request.headers['x-forwarded-for'] || request.socket.remoteAddress;
  const userAgent = request.headers['user-agent'];

  // Normalize the IP address to IPv4 format if necessary
  ipAddress = normalizeIpAddress(ipAddress);

  return {
    ipAddress,
    userAgent,
  };
});
