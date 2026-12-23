using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;

namespace SpecToTypes;

public sealed record DomainPrimitive(string Name, string BaseTypeJa);
public sealed record SumCase(string Name, IReadOnlyList<string> PayloadTypes);

public abstract record TypeDeclaration(string Name);
public sealed record ProductDeclaration(string Name, IReadOnlyList<string> Fields) : TypeDeclaration(Name);
public sealed record SumDeclaration(string Name, IReadOnlyList<SumCase> Cases) : TypeDeclaration(Name);
public sealed record UnitErrorDeclaration(string Name) : TypeDeclaration(Name);
public sealed record FunctionDeclaration(
    string Name,
    IReadOnlyList<string> Inputs,
    string SuccessOutput,
    string? ErrorOutput) : TypeDeclaration(Name);

public sealed record SpecModel(
    IReadOnlyList<DomainPrimitive> Primitives,
    IReadOnlyList<TypeDeclaration> Declarations);

public static class SpecParser
{
    private static readonly Dictionary<string, string> KnownPrimitives = new(StringComparer.Ordinal)
    {
        ["日時"] = "System.DateTimeOffset",
        ["時間間隔"] = "System.TimeSpan",
        ["文字列"] = "string",
        ["整数"] = "int",
        ["真偽値"] = "bool",
    };

    private static readonly string[] AndSeparators = [" と "];
    private static readonly string[] OrSeparators = [" または "];
    private static readonly string[] OfSeparators = [" の "];

    public static bool TryMapPrimitive(string jaName, out string clrType) =>
        KnownPrimitives.TryGetValue(jaName.Trim(), out clrType!);

    public static SpecModel Parse(string text)
    {
        var primitives = new List<DomainPrimitive>();
        var knownTypes = new HashSet<string>(StringComparer.Ordinal);
        var declarations = new List<TypeDeclaration>();

        foreach (var (header, bodyLines) in ReadBlocks(text))
        {
            // 1. 箇条書き（直和型 / 状態ファミリー）
            if (bodyLines.Count > 0 && bodyLines.All(l => l.StartsWith("- ", StringComparison.Ordinal)))
            {
                var cases = new List<SumCase>();
                foreach (string rawLine in bodyLines)
                {
                    string item = rawLine.Substring(2).Trim();
                    var match = Regex.Match(item, @"^(?<case>[^（(]+)(?:[（(](?<payload>[^）)]+)[）)])?$");
                    if (!match.Success)
                    {
                        throw new FormatException($"不正な箇条書きケース記法です: {rawLine}");
                    }

                    string caseName = match.Groups["case"].Value.Trim();
                    List<string> payloads = match.Groups["payload"].Success
                        ? SplitAndTrim(match.Groups["payload"].Value.Trim(), AndSeparators)
                            .Select(term => ResolveTerm(term, primitives, knownTypes))
                            .ToList()
                        : [];
                    knownTypes.Add(caseName);
                    cases.Add(new SumCase(caseName, payloads));
                }

                knownTypes.Add(header);
                declarations.Add(new SumDeclaration(header, cases));
                continue;
            }

            string rhs = string.Join(" ", bodyLines).Trim();

            // 2. 関数型（A → B または C）
            int arrowIdx = rhs.IndexOf('→');
            if (arrowIdx >= 0)
            {
                string lhsExpr = rhs.Substring(0, arrowIdx).Trim();
                string rhsExpr = rhs.Substring(arrowIdx + 1).Trim();

                List<string> inputs = SplitAndTrim(lhsExpr, AndSeparators)
                    .Select(term => ResolveTerm(term, primitives, knownTypes))
                    .ToList();

                List<string> outputs = SplitAndTrim(rhsExpr, OrSeparators);
                if (outputs.Count == 1)
                {
                    string okType = ResolveTerm(outputs[0], primitives, knownTypes);
                    declarations.Add(new FunctionDeclaration(header, inputs, okType, null));
                }
                else if (outputs.Count == 2)
                {
                    string okType = ResolveTerm(outputs[0], primitives, knownTypes);
                    string errType = outputs[1].Trim();
                    if (!knownTypes.Contains(errType) && !KnownPrimitives.ContainsKey(errType))
                    {
                        knownTypes.Add(errType);
                        declarations.Add(new UnitErrorDeclaration(errType));
                    }

                    declarations.Add(new FunctionDeclaration(header, inputs, okType, errType));
                }
                else
                {
                    throw new FormatException($"関数の出力における『または』は2分岐までサポートしています: {rhsExpr}");
                }

                continue;
            }

            // 3. 単独ドメインプリミティブ（例：入眠時刻 の 日時 / 入眠時刻：日時）
            if (KnownPrimitives.ContainsKey(rhs))
            {
                RegisterPrimitive(header, rhs, primitives, knownTypes);
                continue;
            }

            // 4. 直積型（A と B）
            List<string> fields = SplitAndTrim(rhs, AndSeparators)
                .Select(term => ResolveTerm(term, primitives, knownTypes))
                .ToList();

            knownTypes.Add(header);
            declarations.Add(new ProductDeclaration(header, fields));
        }

        return new SpecModel(primitives, declarations);
    }

    private static List<string> SplitAndTrim(string value, string[] separators)
    {
        return value
            .Split(separators, StringSplitOptions.RemoveEmptyEntries)
            .Select(s => s.Trim())
            .Where(s => s.Length > 0)
            .ToList();
    }

    private static string ResolveTerm(
        string term,
        List<DomainPrimitive> primitives,
        HashSet<string> knownTypes)
    {
        List<string> parts = SplitAndTrim(term, OfSeparators);
        if (parts.Count == 2 && KnownPrimitives.ContainsKey(parts[1]))
        {
            RegisterPrimitive(parts[0], parts[1], primitives, knownTypes);
            return parts[0];
        }

        if (KnownPrimitives.TryGetValue(term, out string? clr))
        {
            return clr;
        }

        return term;
    }

    private static void RegisterPrimitive(
        string name,
        string baseTypeJa,
        List<DomainPrimitive> primitives,
        HashSet<string> knownTypes)
    {
        if (knownTypes.Add(name))
        {
            primitives.Add(new DomainPrimitive(name, baseTypeJa));
        }
    }

    private static bool TryParseTopLevelPrimitive(string line, out string name, out string baseTypeJa)
    {
        List<string> parts = SplitAndTrim(line, OfSeparators);
        if (parts.Count == 2
            && KnownPrimitives.ContainsKey(parts[1])
            && !parts[0].StartsWith("-", StringComparison.Ordinal)
            && !parts[0].Contains(" と ")
            && !parts[0].Contains("→"))
        {
            name = parts[0];
            baseTypeJa = parts[1];
            return true;
        }

        name = string.Empty;
        baseTypeJa = string.Empty;
        return false;
    }

    private static List<(string Header, List<string> BodyLines)> ReadBlocks(string text)
    {
        var blocks = new List<(string Header, List<string> BodyLines)>();
        string? currentHeader = null;
        var currentBody = new List<string>();

        foreach (string raw in text.Replace("\r\n", "\n").Split('\n'))
        {
            string trimmed = raw.Trim();
            if (string.IsNullOrEmpty(trimmed) || trimmed.StartsWith("#", StringComparison.Ordinal))
            {
                continue;
            }

            bool isIndented = raw.StartsWith("  ", StringComparison.Ordinal) || raw.StartsWith("\t", StringComparison.Ordinal);
            int colonIdx = trimmed.IndexOf('：');
            if (!isIndented && colonIdx > 0)
            {
                if (currentHeader is not null)
                {
                    blocks.Add((currentHeader, currentBody));
                }

                currentHeader = trimmed.Substring(0, colonIdx).Trim();
                currentBody = [];
                string inlineRhs = trimmed.Substring(colonIdx + 1).Trim();
                if (!string.IsNullOrEmpty(inlineRhs))
                {
                    currentBody.Add(inlineRhs);
                }
            }
            else if (!isIndented && TryParseTopLevelPrimitive(trimmed, out string primName, out string baseTypeJa))
            {
                if (currentHeader is not null)
                {
                    blocks.Add((currentHeader, currentBody));
                    currentHeader = null;
                    currentBody = [];
                }

                blocks.Add((primName, [baseTypeJa]));
            }
            else if (currentHeader is not null)
            {
                currentBody.Add(trimmed);
            }
            else
            {
                throw new FormatException($"ヘッダ（『名前：』）または『名前 の 素の型』の前に解釈できない行が存在します: {raw}");
            }
        }

        if (currentHeader is not null)
        {
            blocks.Add((currentHeader, currentBody));
        }

        return blocks;
    }
}

public static class SpecEmitter
{
    public static string EmitFSharp(SpecModel model, string? moduleName = null)
    {
        var sb = new StringBuilder();
        if (!string.IsNullOrWhiteSpace(moduleName))
        {
            sb.AppendLine($"module {moduleName}");
            sb.AppendLine();
        }

        foreach (DomainPrimitive prim in model.Primitives)
        {
            SpecParser.TryMapPrimitive(prim.BaseTypeJa, out string clrType);
            sb.AppendLine($"type {prim.Name} = {prim.Name} of {clrType}");
        }

        if (model.Primitives.Count > 0 && model.Declarations.Count > 0)
        {
            sb.AppendLine();
        }

        foreach (TypeDeclaration decl in model.Declarations)
        {
            switch (decl)
            {
                case ProductDeclaration prod:
                    sb.AppendLine($"type {prod.Name} = {prod.Name} of {string.Join(" * ", prod.Fields)}");
                    break;

                case SumDeclaration sum:
                    foreach (SumCase c in sum.Cases)
                    {
                        if (c.PayloadTypes.Count > 0)
                        {
                            string recFields = string.Join(
                                "; ",
                                c.PayloadTypes.Select((fieldType, idx) => $"{ToMemberName(fieldType, idx)}: {fieldType}"));
                            sb.AppendLine($"type {c.Name} = {{ {recFields} }}");
                        }
                    }

                    string cases = string.Join(
                        " | ",
                        sum.Cases.Select(c => c.PayloadTypes.Count == 0 ? c.Name : $"{c.Name} of {c.Name}"));
                    sb.AppendLine($"type {sum.Name} = {cases}");
                    break;

                case UnitErrorDeclaration err:
                    sb.AppendLine($"type {err.Name} = {err.Name}");
                    break;

                case FunctionDeclaration fn:
                    string inputSig = string.Join(" * ", fn.Inputs);
                    string outputSig = fn.ErrorOutput is null
                        ? fn.SuccessOutput
                        : $"Result<{fn.SuccessOutput}, {fn.ErrorOutput}>";
                    sb.AppendLine($"type {fn.Name} = {inputSig} -> {outputSig}");
                    break;
            }
        }

        return sb.ToString();
    }

    public static string EmitCSharp15(SpecModel model, string? namespaceName = null)
    {
        var sb = new StringBuilder();
        sb.AppendLine("// <auto-generated />");
        sb.AppendLine("#nullable enable");
        sb.AppendLine();

        if (!string.IsNullOrWhiteSpace(namespaceName))
        {
            sb.AppendLine($"namespace {namespaceName};");
            sb.AppendLine();
        }

        bool usesResult = model.Declarations
            .OfType<FunctionDeclaration>()
            .Any(f => f.ErrorOutput is not null);

        if (usesResult)
        {
            sb.AppendLine("public union Result<T, TError>(T, TError);");
            sb.AppendLine();
        }

        foreach (DomainPrimitive prim in model.Primitives)
        {
            SpecParser.TryMapPrimitive(prim.BaseTypeJa, out string clrType);
            sb.AppendLine($"public readonly record struct {prim.Name}({clrType} 値);");
        }

        if (model.Primitives.Count > 0 && model.Declarations.Count > 0)
        {
            sb.AppendLine();
        }

        foreach (TypeDeclaration decl in model.Declarations)
        {
            switch (decl)
            {
                case ProductDeclaration prod:
                    string prodParams = string.Join(
                        ", ",
                        prod.Fields.Select((fieldType, idx) => $"{fieldType} {ToMemberName(fieldType, idx)}"));
                    sb.AppendLine($"public sealed record {prod.Name}({prodParams});");
                    break;

                case SumDeclaration sum:
                    sb.AppendLine($"public closed record {sum.Name};");
                    foreach (SumCase c in sum.Cases)
                    {
                        if (c.PayloadTypes.Count == 0)
                        {
                            sb.AppendLine($"public sealed record {c.Name} : {sum.Name};");
                        }
                        else
                        {
                            string caseParams = string.Join(
                                ", ",
                                c.PayloadTypes.Select((fieldType, idx) => $"{fieldType} {ToMemberName(fieldType, idx)}"));
                            sb.AppendLine($"public sealed record {c.Name}({caseParams}) : {sum.Name};");
                        }
                    }
                    break;

                case UnitErrorDeclaration err:
                    sb.AppendLine($"public sealed record {err.Name};");
                    break;

                case FunctionDeclaration fn:
                    string fnParams = string.Join(
                        ", ",
                        fn.Inputs.Select((inputType, idx) => $"{inputType} {ToMemberName(inputType, idx)}"));
                    string retType = fn.ErrorOutput is null
                        ? fn.SuccessOutput
                        : $"Result<{fn.SuccessOutput}, {fn.ErrorOutput}>";
                    sb.AppendLine($"public delegate {retType} {fn.Name}({fnParams});");
                    break;
            }
        }

        return sb.ToString();
    }

    private static string ToMemberName(string typeName, int index)
    {
        if (typeName.Contains("."))
        {
            return $"Item{index + 1}";
        }

        return typeName;
    }
}
