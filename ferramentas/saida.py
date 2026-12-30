"""Faz a saída dos scripts chegar com os acentos certos, também no Windows.

No Windows, quando quem lê a saída é outro programa (o terminal do Claude, um "> lista.txt"), o Python escreve na
tabela de letras antiga do sistema. "Ofélia" chega quebrada, e um nome com letra que não existe nessa tabela, como
o polonês "Władysław", derruba o script no meio. No Mac e no Linux já sai certo, e nada muda.

Todo script chama isto antes de começar:

    if __name__ == "__main__":
        from saida import acentos
        acentos()
        main()
"""
import sys


def acentos():
    for canal in (sys.stdout, sys.stderr):
        if hasattr(canal, "reconfigure"):
            canal.reconfigure(encoding="utf-8", errors="replace")
