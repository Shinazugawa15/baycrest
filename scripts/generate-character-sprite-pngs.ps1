param(
  [string]$SourceDirectory = (Join-Path $PSScriptRoot '..\src\assets\images'),
  [string]$OutputDirectory = (Join-Path $PSScriptRoot '..\src\assets\images\characters')
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

Add-Type -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class CharacterSpriteMatte
{
    private const int BorderSamples = 12;
    private const double FloodThreshold = 34.0;
    private const double EdgeThreshold = 58.0;

    public static void Process(string inputPath, string outputPath)
    {
        using (var source = new Bitmap(inputPath))
        using (var bitmap = new Bitmap(source.Width, source.Height, PixelFormat.Format32bppArgb))
        {
            using (var graphics = Graphics.FromImage(bitmap))
            {
                graphics.DrawImage(source, new Rectangle(0, 0, source.Width, source.Height));
            }

            int width = bitmap.Width;
            int height = bitmap.Height;
            var rect = new Rectangle(0, 0, width, height);
            var data = bitmap.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
            var pixels = new byte[Math.Abs(data.Stride) * height];
            Marshal.Copy(data.Scan0, pixels, 0, pixels.Length);

            var left = new double[height, 3];
            var right = new double[height, 3];
            BuildBackgroundProfile(pixels, width, height, data.Stride, left, right);

            int count = width * height;
            var background = new bool[count];
            var stack = new int[count];
            int stackSize = 0;

            for (int y = 0; y < height; y++)
            {
                for (int x = 0; x < width; x++)
                {
                    if (DistanceToBackground(pixels, width, data.Stride, x, y, left, right) <= FloodThreshold)
                    {
                        if (x == 0 || x == width - 1 || y == 0 || y == height - 1)
                        {
                            int index = y * width + x;
                            background[index] = true;
                            stack[stackSize++] = index;
                        }
                    }
                }
            }

            while (stackSize > 0)
            {
                int index = stack[--stackSize];
                int x = index % width;
                int y = index / width;
                for (int oy = -1; oy <= 1; oy++)
                {
                    int ny = y + oy;
                    if (ny < 0 || ny >= height) continue;
                    for (int ox = -1; ox <= 1; ox++)
                    {
                        if (ox == 0 && oy == 0) continue;
                        int nx = x + ox;
                        if (nx < 0 || nx >= width) continue;
                        int next = ny * width + nx;
                        if (background[next]) continue;
                        if (DistanceToBackground(pixels, width, data.Stride, nx, ny, left, right) > FloodThreshold) continue;
                        background[next] = true;
                        stack[stackSize++] = next;
                    }
                }
            }

            for (int y = 0; y < height; y++)
            {
                for (int x = 0; x < width; x++)
                {
                    int index = y * width + x;
                    if (!background[index] && !TouchesBackground(background, width, height, x, y)) continue;

                    double distance = DistanceToBackground(pixels, width, data.Stride, x, y, left, right);
                    int alpha = SmoothAlpha(distance);
                    int offset = y * data.Stride + x * 4;
                    pixels[offset + 3] = (byte)alpha;

                    if (alpha > 0 && alpha < 255)
                    {
                        double amount = alpha / 255.0;
                        double inverse = 1.0 - amount;
                        double ratio = x / (double)Math.Max(1, width - 1);
                        for (int channel = 0; channel < 3; channel++)
                        {
                            double matte = left[y, channel] * (1.0 - ratio) + right[y, channel] * ratio;
                            int componentOffset = offset + (2 - channel);
                            double foreground = (pixels[componentOffset] - inverse * matte) / amount;
                            pixels[componentOffset] = (byte)Math.Max(0, Math.Min(255, Math.Round(foreground)));
                        }
                    }
                }
            }

            Marshal.Copy(pixels, 0, data.Scan0, pixels.Length);
            bitmap.UnlockBits(data);
            bitmap.Save(outputPath, ImageFormat.Png);
        }
    }

    private static void BuildBackgroundProfile(byte[] pixels, int width, int height, int stride, double[,] left, double[,] right)
    {
        var leftSamples = new double[BorderSamples];
        var rightSamples = new double[BorderSamples];
        for (int y = 0; y < height; y++)
        {
            for (int channel = 0; channel < 3; channel++)
            {
                for (int i = 0; i < BorderSamples; i++)
                {
                    leftSamples[i] = pixels[y * stride + i * 4 + (2 - channel)];
                    rightSamples[i] = pixels[y * stride + (width - BorderSamples + i) * 4 + (2 - channel)];
                }
                Array.Sort(leftSamples);
                Array.Sort(rightSamples);
                left[y, channel] = Median(leftSamples);
                right[y, channel] = Median(rightSamples);
            }
        }

        // Smooth JPEG variation without flattening the artwork's vertical backdrop tint.
        int radius = 5;
        for (int channel = 0; channel < 3; channel++)
        {
            var leftRaw = new double[height];
            var rightRaw = new double[height];
            for (int y = 0; y < height; y++)
            {
                leftRaw[y] = left[y, channel];
                rightRaw[y] = right[y, channel];
            }
            for (int y = 0; y < height; y++)
            {
                double leftSum = 0;
                double rightSum = 0;
                int samplesInWindow = 0;
                for (int oy = -radius; oy <= radius; oy++)
                {
                    int sy = Math.Max(0, Math.Min(height - 1, y + oy));
                    leftSum += leftRaw[sy];
                    rightSum += rightRaw[sy];
                    samplesInWindow++;
                }
                left[y, channel] = leftSum / samplesInWindow;
                right[y, channel] = rightSum / samplesInWindow;
            }
        }
    }

    private static double Median(double[] values)
    {
        int middle = values.Length / 2;
        return (values[middle - 1] + values[middle]) / 2.0;
    }

    private static double DistanceToBackground(byte[] pixels, int width, int stride, int x, int y, double[,] left, double[,] right)
    {
        int offset = y * stride + x * 4;
        double ratio = x / (double)Math.Max(1, width - 1);
        double red = left[y, 0] * (1.0 - ratio) + right[y, 0] * ratio;
        double green = left[y, 1] * (1.0 - ratio) + right[y, 1] * ratio;
        double blue = left[y, 2] * (1.0 - ratio) + right[y, 2] * ratio;
        double db = pixels[offset] - blue;
        double dg = pixels[offset + 1] - green;
        double dr = pixels[offset + 2] - red;
        return Math.Sqrt(db * db + dg * dg + dr * dr);
    }

    private static bool TouchesBackground(bool[] mask, int width, int height, int x, int y)
    {
        for (int oy = -1; oy <= 1; oy++)
        {
            int ny = y + oy;
            if (ny < 0 || ny >= height) continue;
            for (int ox = -1; ox <= 1; ox++)
            {
                int nx = x + ox;
                if (nx >= 0 && nx < width && mask[ny * width + nx]) return true;
            }
        }
        return false;
    }

    private static int SmoothAlpha(double distance)
    {
        const double start = 5.0;
        const double end = EdgeThreshold;
        double value = Math.Max(0, Math.Min(1, (distance - start) / (end - start)));
        value = value * value * (3.0 - 2.0 * value);
        return (int)Math.Round(value * 255.0);
    }
}
'@ -ReferencedAssemblies 'System.Drawing'

if (-not (Test-Path -LiteralPath $SourceDirectory -PathType Container)) {
  throw "Portrait source folder not found: $SourceDirectory"
}

New-Item -ItemType Directory -Path $OutputDirectory -Force | Out-Null
$portraitFiles = Get-ChildItem -LiteralPath $SourceDirectory -Filter 'portrait_*.jpg' -File
if ($portraitFiles.Count -eq 0) {
  throw "No portrait_*.jpg sources found in $SourceDirectory"
}

foreach ($portrait in $portraitFiles) {
  $outputPath = Join-Path $OutputDirectory ($portrait.BaseName + '.png')
  [CharacterSpriteMatte]::Process($portrait.FullName, $outputPath)
  Write-Output "Created $outputPath"
}
