import { Link2, Mail, MessageSquareText } from 'lucide-react';
import type { Route } from './content';

export const toolRoutes = ['url', 'message', 'email'] as const;
export const toolIcons = { url: Link2, message: MessageSquareText, email: Mail };

export function href(route: Route) {
  return route === 'home' ? '#/' : '#/' + route;
}
