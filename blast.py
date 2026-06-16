from Bio import SeqIO, AlignIO
from Bio.Seq import Seq
from Bio.SeqRecord import SeqRecord
from Bio.Align import MultipleSeqAlignment
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.colors import ListedColormap
from matplotlib.patches import Patch

# Cleaned sequences (remove newlines/spaces)
raw_sequences = [
    """CTTCACACAACTAGAGCACAAGCATCAAATCCAAGTAAGTATTAGTTAACGCAAATCCACCATGAAGACCTTACTCATCCTAACAATCCTTGCGATGGCAACAACCATCGCCACCGCCAATATGCAAGTCGACCCCAGCGGCCAAGTACAATGGCCACAACAACAACCATTCCCCCAGCCCCAACAACCATTCTGCCAGCAACCACAACGAACTATTCCCCAACCCCATCAAACATTCCACCATCAACCACAACAAACATTTCCCCAACCCCAACAAACATACCCCCATCAACCACAACAACAATTTCCCCAGACCCAACAACCACAACAACCATTTCCCCAGCCCCAACAAACATTCCCCCAACAACCCCAACTACCATTTCCCCAACAACCCCAACAACCAGCTCAATTGGAGGGGATCAGGTCATTGGTATTGAAAACTCTTCCAACCATGTGCAACGTGTATGTGCCACCTGACTGCTCCACCATCAACGTACCATATGCCAACATAGACGCTGGCATTGGTGGCCAATGAAAAATGCAAGATCATCGTTGCTTAGCCGATTCATC""",
    """TATTAGTTAACGCAAATCCACTATGAAGACCTTACTCATCCTAACAATCCTTGCGATGGCAACAACCATCGCCACCGCCAATATGCAAGTCGACCCCAGCGGCCAAGTACAATGGCCACAACAACAACCATTCCCCCAGCCCCAACAACCATTCTGCCAGCAACCACAACGAACTATTCCCCAACCCCATCAAACATTCCACCATCAACCACAACAAACATTTCCCCAACCCCAACAAACATACCCCCATCAACCACAACAACAATTTCCCCAGACCCAACAACCACAACAACCATTTCCCCAGCCCCAACAAACATTCCCCCAACAACCCCAACTACCATTTCCCCAACAACCCCAACAACCATTCCCCCAGCCTCAGCAACCCCAACAACCATTTCCCCAGTCACAACAACCACAACAACCTTTTCCCCAGCCCCAACAACAATTTCCGCAGCCCCAACAACCACAACAATCATTCCCCCAACAACAACAACCGGCGATTCAGTCATTTCTACAACAACAGATGAACCCCTGCAAGAATTTCCTCTTGCAGCAATGCAACCATGTGTCATTGGTGTCATCTCTCGTGTCAATAATTTTGCCACGAAGTGATTGCCAGGTGATGCAGCAACAATGTTGCCAACAACTAGCACAAATTCCTCAACAGCTCCAGTGCGCAGCCATCCACAGCGTCGCGCATTCCATCATCATGCAACAAGAACAACAACAAGGCGTGCCGATCCTGCGGCCACTATTTCAGCTCGCCCAGGGTCTGGGTATCATCCAACCTCAACAACCAGCTCAATTGGAGGGGATCAGGTCATTGGTATTGAAAACTCTTCCAACCATGTGCAACGTGTATGTGCCACCTGACTGCTCCACCATCAACGTACCATATGCCAACATAGACGCTGGCATTGGTGGACAATGAAAAATGGAAGAGTTATGCTAATAGGTAGATGGATCATCGTTGCTTAGCTGATTCATC""",
    """ATGAAGACCTTACTCATCCTAACAATCCTTGCGATGGCAACAACCATCGCCACCGCCAATATGCAAGTCGACCCCAGCGGCCAAGTACAATGGCCACAACAACAACCATTCCCCCAGCCCCAACAACCATTCTGCGAGCAACCACAACGAACTATTCCCCAACCCCATCAAACATTCCACCATCAACCACAACAAACATTTCCCCAACCCGAACAAACATACCCCCATCAACCACAACAACAATTTCCCCAGACCCAACAACCACAACAACCATTTCCCCAGCCCCAACAAACATTCCCCCAACAACCCCAACTACCATTTCCCCAACAACCCCAACAACCATTCCCCAGCCTCAGCAACCCCAACAACCATTTCCCCAGTCACAACAACCACAACAACCTTTTCCCCAGCCCCAACAACAATTTCCGCAGCCCCAACAACCACAACAATCATTCCCCCAACAACAACAACCGGCGATTCAGTCATTTCTACAACAACAGATGAACCCCTGCAAGAATTTCCTCTTGCAGCAATGCAACCATGTGTCATTGGTGTCATCTCTCGTGTCAATAATTTTGCCACGAAGTGATTGCCAGGTGATGCAGCAACAATGTTGCCAACAACTAGCACAAATTCCTCAACAGCTCCAGTGCGCAGCCATCCACAGCGTCGCGCATTCCATCATCATGCAACAAGAACAACAACAAGGCGTGCCGATCCTGCGGCCACTATTTCAGCTCGCCCAGGGTCTGGGTATCATCCAACCTCAACAACCAGCTCAATTGGAGGGGATCAGGTCATTGGTATTGAAAACTCTTCCAACCATGTGCAACGTGTATGT""",
    """ATGAAGACCTTACTCATCCTAACAATCCTTGCGATGGCAACAACCATCGCCACCGCCAATATGCAAGTCGACCCCAGCGGCCAAGTACAATGGCCACAACAACAACCATTCCCCCAGCCCCAACAACCATTCTGCGAGCAACCACAACGAACTATTCCCCAACCCCATCAAACATTCCACCATCAACCACAACAAACATTTCCCCAACCCGAACAAACATACCCCCATCAACCACAACAACAATTTCCCCAGACCCAACAACCACAACAACCATTTCCCCAGCCCCAACAAACATTCCCCCAACAACCCCAACTACCATTTCCCCAACAACCCCAACAACCATTCCCCAGCCTCAGCAACCCCAACAACCATTTCCCCAGTCACAACAACCACAACAACCTTTTCCCCAGCCCCAACAACAATTTCCGCAGCCCCAACAACCACAACAATCATTCCCCCAACAACAACAACCGGCGATTCAGTCATTTCTACAACAACAGATGAACCCCTGCAAGAATTTCCTCTTGCAGCAATGCAACCATGTGTCATTGGTGTCATCTCTCGTGTCAATAATTTTGCCACGAAGTGATTGCCAGGTGATGCAGCAACAATGTTGCCAACAACTAGCACAAATTCCTCAACAGCTCCAGTGCGCAGCCATCCACAGCGTCGCGCATTCCATCATCATGCAACAAGAACAACAACAAGGCGTGCCGATCCTGCGGCCACTATTTCAGCTCGCCCAGGGCCTGGGTATCATCCAACCTCAACAACCAGCTCAATTGGAGGGGATCAGGTCATTGGTATTGAAAACTCTTCCAACCATGTGCAACGTGTATGTGCCACCTGACTGCTCCACCATCAACGTACCATATGCCAACATAGACGCTGGCATTGGTGGCCAA"""
]

keys = ['HQ631427', 'FJ006577', 'X53412', 'X77963']

records = []
for k, s in zip(keys, raw_sequences):
    clean = s.replace('\n', '').replace(' ', '')
    records.append(SeqRecord(Seq(clean), id=k, description=''))

maxL = max(len(r.seq) for r in records)
alignment = MultipleSeqAlignment(
    [SeqRecord(Seq(str(r.seq) + '-'*(maxL - len(r.seq))), id=r.id) for r in records]
)

# -----------------------------------------------------------
# 3. HTML: ONE FILE, ONE TABLE (NO GAPS), ROWS = SEQUENCES
# -----------------------------------------------------------
def write_no_gaps_table_html(aln, out_html='alignment_table.html'):
    base_clr = {'A': '#FF6B6B', 'C': "#2A93CB", 'G': "#45D166",
                'T': '#FFD166', '-': '#FFFFFF'}
    txt_clr  = {'A': '#000', 'C': '#000', 'G': '#000', 'T': '#000', '-': '#900'}

    def table_chunk(title, aln_obj):
        html = f'<h2>{title}</h2><table border=1 cellpadding=3 cellspacing=0>'
        # header – every 10th position
        html += '<tr><th>Seq\\Pos</th>'
        for pos in range(1, aln_obj.get_alignment_length() + 1):
            html += f'<th>{"&nbsp;" if pos % 10 else pos}</th>'
        html += '</tr>'

        for rec in aln_obj:
            html += f'<tr><td><b>{rec.id}</b></td>'
            for base in str(rec.seq):
                if base == '-':
                    html += '<td></td>'
                else:
                    bg = base_clr.get(base, '#fff')
                    fg = txt_clr.get(base, '#000')
                    html += f'<td style="background:{bg};color:{fg}">{base}</td>'
            html += '</tr>'
        html += '</table><br>'
        return html

    with open(out_html, 'w') as fh:
        fh.write('<html><head><meta charset="utf-8"><style>')
        fh.write('body{font-family:monospace;font-size:11px}')
        fh.write('td{min-width:14px;text-align:center}')
        fh.write('th{background-color:#f0f0f0}')
        fh.write('</style></head><body>')
        # Only write the WITHOUT gaps table
        fh.write(table_chunk('Alignment WITHOUT gaps (gaps removed per row)', aln))
        fh.write('</body></html>')
    print('→  alignment_table.html  (rows = sequences, gaps removed per row)')

write_no_gaps_table_html(alignment)

# -----------------------------------------------------------
# 4. IMPROVED PLOT – EASIER TO READ
# -----------------------------------------------------------
def create_readable_plot(aln, png='alignment_readable.png'):
    base_map = {'A': 0, 'C': 1, 'G': 2, 'T': 3, '-': 4}
    # Muted, colorblind-friendly palette
    colors   = ['#FF8888', '#55C4C4', '#5CD185', '#FFD666', '#FFFFFF']
    cmap     = ListedColormap(colors)

    mat = np.array([[base_map.get(b, 4) for b in str(rec.seq)] for rec in aln])
    gap_count = int(np.sum(mat == 4))
    
    L = aln.get_alignment_length()
    
    # Dynamic sizing: 20 units per 1000bp, minimum 10, maximum 40
    width = min(40, max(10, L / 50))
    height = max(4, len(keys) * 0.8)
    
    fig, ax = plt.subplots(figsize=(width, height), dpi=200)
    
    # Display the alignment matrix
    im = ax.imshow(mat, cmap=cmap, aspect='auto')
    
    # Improve sequence labels
    ax.set_yticks(range(len(keys)))
    ax.set_yticklabels(keys, fontsize=10, fontweight='bold')
    ax.set_ylabel('Sequences', fontsize=11, fontweight='bold')
    
    # Improve position labels
    ax.set_xticks(np.arange(0, L, 50))
    ax.set_xticklabels(np.arange(0, L, 50), rotation=90, fontsize=8)
    ax.set_xlabel('Position (bp)', fontsize=11, fontweight='bold')
    
    # Clear, informative title
    gap_pct = gap_count/(L*len(keys))*100
    ax.set_title(f'Alignment Visualization\nGap symbols: {gap_count} ({gap_pct:.1f}% of matrix)', 
                 fontsize=12, fontweight='bold', pad=15)

    # Add subtle grid lines
    ax.set_xticks(np.arange(-0.5, L, 50), minor=True)
    ax.set_yticks(np.arange(-0.5, len(keys), 1), minor=True)
    ax.grid(which='minor', color='lightgray', linestyle='-', linewidth=1.2, alpha=0.7)

    # Overlay base letters (larger and clearer)
    for pos in range(0, L, 50):
        for j, rec in enumerate(aln):
            base = str(rec.seq[pos])
            ax.text(pos, j, base, ha='center', va='center',
                    fontsize=8, color='black' if base != '-' else 'red',
                    fontweight='bold' if base == '-' else 'normal')

    # Add color legend
    legend_elements = [
        Patch(facecolor=colors[0], label='A'),
        Patch(facecolor=colors[1], label='C'),
        Patch(facecolor=colors[2], label='G'),
        Patch(facecolor=colors[3], label='T'),
        Patch(facecolor=colors[4], label='Gap')
    ]
    ax.legend(handles=legend_elements, loc='upper right', fontsize=8, 
              bbox_to_anchor=(1.0, 1.0), framealpha=0.9)

    # Save with tight layout
    plt.tight_layout()
    plt.savefig(png, dpi=200, bbox_inches='tight')
    plt.close()
    print('→ ', png)

create_readable_plot(alignment)