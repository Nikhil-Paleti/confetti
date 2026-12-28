/** True where the page shows text, a picture or a control over `box`. */
export function covered(box: DOMRect): boolean {
  const words = document.createRange();
  return [0, 0.25, 0.5, 0.75, 1].some((down) =>
    [0, 0.5, 1].some((across) => {
      const over = document
        .elementsFromPoint(
          box.left + across * box.width,
          box.top + down * box.height,
        )
        .find((element) => !element.closest(".confetti-signpost"));
      if (over?.closest("svg, img, button, input")) return true;
      return [...(over?.childNodes ?? [])].some((node) => {
        if (!(node instanceof Text) || !node.data.trim()) return false;
        words.selectNode(node);
        // Its lines, which can end before the box.
        return [...words.getClientRects()].some(
          (line) =>
            line.right > box.left &&
            line.left < box.right &&
            line.bottom > box.top &&
            line.top < box.bottom,
        );
      });
    }),
  );
}
