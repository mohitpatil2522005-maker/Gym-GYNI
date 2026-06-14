import { supabase } from "./supabase";

const DEFAULT_BUCKET = "user-files";

export interface UploadResult {
  success: boolean;
  message: string;
  data: {
    path: string;
    id: string;
    fullPath: string;
  } | null;
}

export interface DownloadResult {
  success: boolean;
  message: string;
  data: Blob | null;
  path: string | null;
}

export interface DeleteResult {
  success: boolean;
  message: string;
}

export async function uploadFile(
  file: File,
  path: string,
  bucket: string = DEFAULT_BUCKET
): Promise<UploadResult> {
  const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
    upsert: false,
  });

  if (error) {
    return {
      success: false,
      message: error.message,
      data: null,
    };
  }

  return {
    success: true,
    message: "File uploaded successfully",
    data: {
      path: data.path,
      id: data.id,
      fullPath: data.fullPath,
    },
  };
}

export async function downloadFile(
  path: string,
  bucket: string = DEFAULT_BUCKET
): Promise<DownloadResult> {
  const { data, error } = await supabase.storage.from(bucket).download(path);

  if (error) {
    return {
      success: false,
      message: error.message,
      data: null,
      path: null,
    };
  }

  return {
    success: true,
    message: "File downloaded successfully",
    data: data,
    path: path,
  };
}

export async function deleteFile(
  path: string,
  bucket: string = DEFAULT_BUCKET
): Promise<DeleteResult> {
  const { error } = await supabase.storage.from(bucket).remove([path]);

  if (error) {
    return {
      success: false,
      message: error.message,
    };
  }

  return {
    success: true,
    message: "File deleted successfully",
  };
}

export async function getPublicUrl(
  path: string,
  bucket: string = DEFAULT_BUCKET
): Promise<string | null> {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

export async function listFiles(
  path: string = "",
  bucket: string = DEFAULT_BUCKET
): Promise<{ path: string; id: string; fullPath: string }[]> {
  const { data } = await supabase.storage.from(bucket).list(path);
  return (data ?? []).map((file) => ({
    path: file.name,
    id: file.id ?? "",
    fullPath: file.fullPath ?? file.name,
  }));
}