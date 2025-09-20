import { createClient } from '@supabase/supabase-js';
import { logger } from './logger';

// Supabase client configuration
class SupabaseService {
  private static instance: SupabaseService;
  private client: any;

  private constructor() {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      logger.warn('⚠️ Supabase configuration not found. Some features may be limited.');
      return;
    }

    try {
      this.client = createClient(supabaseUrl, supabaseKey);
      logger.info('✅ Supabase client initialized successfully');
    } catch (error) {
      logger.error('❌ Failed to initialize Supabase client:', error);
    }
  }

  public static getInstance(): SupabaseService {
    if (!SupabaseService.instance) {
      SupabaseService.instance = new SupabaseService();
    }
    return SupabaseService.instance;
  }

  public getClient() {
    return this.client;
  }

  // Real-time subscription helper
  public createRealtimeSubscription(table: string, callback: (payload: any) => void) {
    if (!this.client) {
      logger.warn('Supabase client not available for real-time subscriptions');
      return null;
    }

    return this.client
      .channel(`public:${table}`)
      .on('postgres_changes', 
        { event: '*', schema: 'public', table }, 
        callback
      )
      .subscribe();
  }

  // Storage helper for file uploads
  public async uploadFile(bucket: string, path: string, file: File | Buffer) {
    if (!this.client) {
      throw new Error('Supabase client not available');
    }

    const { data, error } = await this.client.storage
      .from(bucket)
      .upload(path, file);

    if (error) {
      logger.error('File upload error:', error);
      throw error;
    }

    return data;
  }

  // Get public URL for uploaded files
  public getPublicUrl(bucket: string, path: string) {
    if (!this.client) {
      throw new Error('Supabase client not available');
    }

    const { data } = this.client.storage
      .from(bucket)
      .getPublicUrl(path);

    return data.publicUrl;
  }
}

// Export singleton instance
export const supabaseService = SupabaseService.getInstance();
export const supabase = supabaseService.getClient();
export default SupabaseService;