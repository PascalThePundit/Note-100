import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatDistanceToNow } from 'date-fns';
import { Role } from '@prisma/client';

interface SubscriptionCardProps {
  user: {
    subscriptionType: string | null;
    subscriptionEnd: Date | null;
    aiCredits: number;
    role: Role;
  };
  onRenew: () => void;
  onUpgrade: () => void;
}

export function SubscriptionCard({ user, onRenew, onUpgrade }: SubscriptionCardProps) {
  const UNLIMITED_ROLES = [
    Role.ADMIN,
    Role.COURSEREP,
    Role.FACULTYHEAD,
    Role.DEVELOPER,
  ];

  const hasUnlimitedAccess = UNLIMITED_ROLES.includes(user.role);
  const isExpired = user.subscriptionEnd ? new Date(user.subscriptionEnd) < new Date() : false;
  const timeLeft = user.subscriptionEnd
    ? formatDistanceToNow(new Date(user.subscriptionEnd), { addSuffix: true })
    : null;

  return (
    <Card className="p-6 space-y-4">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">
          {user.subscriptionType
            ? `Note 100 ${user.subscriptionType.charAt(0).toUpperCase() + user.subscriptionType.slice(1)}`
            : 'No Active Plan'}
        </h2>
        
        {user.subscriptionType && timeLeft && (
          <p className="text-gray-600">
            {isExpired ? 'Expired' : 'Expires'} {timeLeft}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <h3 className="text-lg font-semibold">AI Credits</h3>
        <p className="text-3xl font-bold">
          {hasUnlimitedAccess ? '∞' : user.aiCredits}
        </p>
        {!hasUnlimitedAccess && user.subscriptionType === 'prime' && (
          <p className="text-sm text-gray-600">
            {user.aiCredits} credits remaining this semester
          </p>
        )}
      </div>

      <div className="pt-4">
        {user.subscriptionType ? (
          <Button
            onClick={onRenew}
            className="w-full"
            variant={isExpired ? "default" : "outline"}
          >
            {isExpired ? 'Renew Now' : 'Extend Subscription'}
          </Button>
        ) : (
          <Button onClick={onUpgrade} className="w-full">
            Upgrade to Prime
          </Button>
        )}
      </div>

      {user.subscriptionType === 'prime' && (
        <div className="pt-2 text-sm text-gray-600">
          <h4 className="font-semibold">Prime Benefits:</h4>
          <ul className="list-disc list-inside space-y-1 mt-2">
            <li>Full access to Voho AI assistant</li>
            <li>Past question analysis</li>
            <li>Upload privileges</li>
            <li>3000 AI credits per semester</li>
          </ul>
        </div>
      )}
    </Card>
  );
}