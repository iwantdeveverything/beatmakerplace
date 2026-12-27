import { supabase } from '../../../lib/supabase';

export async function revalidatePublishedPagesCache(): Promise<boolean> {
  if (!supabase) return false;

  try {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) return false;

    const res = await fetch('/api/page-builder/revalidate', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!res.ok) {
      console.warn(
        `Page builder cache revalidation returned HTTP ${res.status}.`
      );
      return false;
    }

    return true;
  } catch (err) {
    console.warn(
      'Failed to trigger page builder cache revalidation:',
      err instanceof Error ? err.message : 'unknown error'
    );
    return false;
  }
}
