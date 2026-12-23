using System.Text;

namespace SpecToTypes;

/// <summary>
/// 制限日本語文法（：・箇条書き・（）・&lt;名前&gt; の &lt;素の型&gt;・と・または・→）から
/// F# および C# 15（closed record / union）の型定義を決定論的に生成する変換器。
/// </summary>
public static class Program
{
    public static int Main(string[] args)
    {
        string? specPath = null;
        string target = "both"; // fsharp | csharp | both
        string? fsharpModule = null;
        string? csharpNamespace = null;
        string? outPath = null;

        for (int i = 0; i < args.Length; i++)
        {
            switch (args[i])
            {
                case "--spec" when i + 1 < args.Length:
                    specPath = args[++i];
                    break;
                case "--target" when i + 1 < args.Length:
                    target = args[++i].ToLowerInvariant();
                    break;
                case "--fsharp-module" when i + 1 < args.Length:
                    fsharpModule = args[++i];
                    break;
                case "--csharp-namespace" when i + 1 < args.Length:
                    csharpNamespace = args[++i];
                    break;
                case "--out" when i + 1 < args.Length:
                    outPath = args[++i];
                    break;
                default:
                    if (!args[i].StartsWith("--", StringComparison.Ordinal) && specPath is null)
                    {
                        specPath = args[i];
                    }
                    break;
            }
        }

        specPath ??= Path.Combine(Directory.GetCurrentDirectory(), "spec-to-types", "sleep-spec.txt");
        if (!File.Exists(specPath))
        {
            Console.Error.WriteLine($"Spec file not found: {specPath}");
            return 1;
        }

        string specText = File.ReadAllText(specPath, Encoding.UTF8);
        SpecModel model = SpecParser.Parse(specText);

        string rendered = target switch
        {
            "fsharp" => SpecEmitter.EmitFSharp(model, fsharpModule),
            "csharp" => SpecEmitter.EmitCSharp15(model, csharpNamespace),
            "both" => $"""
                // === F# (決定論的変換) ===
                {SpecEmitter.EmitFSharp(model, fsharpModule).TrimEnd()}

                // === C# 15 (closed record / union による等価表現) ===
                {SpecEmitter.EmitCSharp15(model, csharpNamespace).TrimEnd()}
                """ + Environment.NewLine,
            _ => throw new ArgumentException($"Unknown --target: {target}")
        };

        if (outPath is not null)
        {
            Directory.CreateDirectory(Path.GetDirectoryName(Path.GetFullPath(outPath))!);
            File.WriteAllText(outPath, rendered, new UTF8Encoding(encoderShouldEmitUTF8Identifier: false));
        }
        else
        {
            Console.Write(rendered);
        }

        return 0;
    }
}
