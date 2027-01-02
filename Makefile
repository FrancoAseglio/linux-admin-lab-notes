# Shortcuts for the scripts you run on your Mac. `make` alone lists them.

EXAMS := a b c

.DEFAULT_GOAL := help
.PHONY: help setup reset console shell teardown quiz $(EXAMS:%=exam-%) $(EXAMS:%=grade-%)

help:
	@echo "make setup      start the lab servers (the first time: a few minutes)"
	@echo "make reset      delete both servers and start fresh ones"
	@echo "make shell      log in to server1"
	@echo "make console    server1's own screen in this terminal, for lab 12"
	@echo "make teardown   remove everything"
	@echo
	@echo "make exam-a     start mock exam a, b or c (deletes everything on both servers)"
	@echo "make grade-a    restart server1 and grade exam a, b or c"
	@echo
	@echo "make quiz       open the interactive quiz in your browser"

setup reset console teardown:
	@./lab-env/$@.sh

shell:
	@limactl shell --workdir /home/student server1

quiz:
	@xdg-open quiz/index.html 2>/dev/null || open quiz/index.html 2>/dev/null || echo "Open quiz/index.html in a browser"

$(EXAMS:%=exam-%): exam-%:
	@./13-mock-exams/start.sh $*

$(EXAMS:%=grade-%): grade-%:
	@./13-mock-exams/grade.sh $*
